import express, { type Express } from "express";
import { createServer, type Server } from "http";
import cors from "cors";
import { spawn } from "child_process";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";

const app: Express = express();
const PORT = process.env.PORT || 5000;
const NEXT_PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(cors({
  origin: true,
  credentials: true,
}));

async function registerRoutes(): Promise<Server> {
  await setupAuth(app);

  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post('/api/edit-image', isAuthenticated, async (req: any, res) => {
    try {
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      const { image, prompt } = req.body;

      if (!image || !prompt) {
        return res.status(400).json({ error: 'Missing image or prompt' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'Gemini API key not configured' });
      }

      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

      const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
      const imageBuffer = Buffer.from(base64Data, 'base64');

      const imagePart = {
        inlineData: {
          data: imageBuffer.toString('base64'),
          mimeType: 'image/jpeg',
        },
      };

      const result = await model.generateContent([prompt, imagePart]);
      const response = await result.response;
      const text = response.text();

      res.json({ result: text });
    } catch (error: any) {
      console.error('Error editing image:', error);
      res.status(500).json({ error: error.message || 'Failed to edit image' });
    }
  });

  app.use(async (req, res) => {
    try {
      const target = `http://localhost:${NEXT_PORT}${req.url}`;
      
      const headers: any = { ...req.headers };
      delete headers['host'];
      delete headers['connection'];

      const response = await fetch(target, {
        method: req.method,
        headers: headers,
        body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
      });

      res.status(response.status);
      response.headers.forEach((value, key) => {
        if (key !== 'connection' && key !== 'transfer-encoding') {
          res.setHeader(key, value);
        }
      });
      
      const body = await response.text();
      res.send(body);
    } catch (error) {
      console.error('Proxy error:', error);
      res.status(502).send('Bad Gateway');
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function startServer() {
  console.log('Starting Next.js dev server...');
  const nextProcess = spawn('npm', ['run', 'next:dev'], {
    stdio: 'inherit',
    shell: true,
  });

  await new Promise(resolve => setTimeout(resolve, 3000));

  const server = await registerRoutes();
  
  server.listen(PORT, () => {
    console.log(`Express server running on port ${PORT}`);
    console.log(`Proxying to Next.js on port ${NEXT_PORT}`);
  });

  process.on('SIGTERM', () => {
    nextProcess.kill();
    process.exit(0);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
