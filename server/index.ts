import express, { type Express } from "express";
import { createServer, type Server } from "http";
import cors from "cors";
import { spawn } from "child_process";
import { createProxyMiddleware } from "http-proxy-middleware";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";

const app: Express = express();
const PORT = process.env.PORT || 5000;
const NEXT_PORT = 3000;

function parseObjectPath(path: string): {
  bucketName: string;
  objectName: string;
} {
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }
  const pathParts = path.split("/");
  if (pathParts.length < 3) {
    throw new Error("Invalid path: must contain at least a bucket name");
  }

  const bucketName = pathParts[1];
  const objectName = pathParts.slice(2).join("/");

  return {
    bucketName,
    objectName,
  };
}

app.use(cors({
  origin: true,
  credentials: true,
}));

async function registerRoutes(): Promise<Server> {
  await setupAuth(app);

  app.use(express.json({ limit: '50mb' }));

  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const dbUser = await storage.getUser(userId);
      
      if (!dbUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const user = {
        id: dbUser.id,
        email: dbUser.email || '',
        name: `${dbUser.firstName || ''} ${dbUser.lastName || ''}`.trim() || 'User',
        profile_pic_url: dbUser.profileImageUrl || null,
        plan: dbUser.plan || 'free',
        created_at: dbUser.createdAt?.toISOString() || new Date().toISOString(),
      };
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post('/api/edit-image', isAuthenticated, async (req: any, res) => {
    try {
      const { GoogleGenAI } = await import('@google/genai');
      const { image, prompt } = req.body;

      if (!image || !prompt) {
        return res.status(400).json({ error: 'Missing image or prompt' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'Gemini API key not configured' });
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
      const mimeType = image.match(/^data:(image\/\w+);base64,/)?.[1] || 'image/png';

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Data,
                },
              },
            ],
          },
        ],
      });

      if (!response.candidates || !response.candidates[0] || !response.candidates[0].content?.parts) {
        return res.status(500).json({ error: 'No response from AI' });
      }

      for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          console.log(part.text);
        } else if (part.inlineData) {
          const imageData = part.inlineData.data;
          const resultImage = `data:image/png;base64,${imageData}`;
          return res.json({ result: resultImage });
        }
      }

      res.status(500).json({ error: 'No image generated' });
    } catch (error: any) {
      console.error('Error editing image:', error);
      res.status(500).json({ error: error.message || 'Failed to edit image' });
    }
  });

  app.post('/api/save-image', isAuthenticated, async (req: any, res) => {
    try {
      const { ObjectStorageService } = await import('./objectStorage');
      const { objectStorageClient } = await import('./objectStorage');
      const { image, prompt } = req.body;

      if (!image) {
        return res.status(400).json({ error: 'Missing image' });
      }

      const userId = req.user.claims.sub;
      const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
      const objectStorageService = new ObjectStorageService();

      const privateObjectDir = process.env.PRIVATE_OBJECT_DIR || '';
      if (!privateObjectDir) {
        return res.status(500).json({ error: 'Object storage not configured' });
      }

      const imageId = require('crypto').randomUUID();
      const objectPath = `${privateObjectDir}/uploads/${imageId}.png`;
      const { bucketName, objectName } = parseObjectPath(objectPath);

      const bucket = objectStorageClient.bucket(bucketName);
      const file = bucket.file(objectName);

      await file.save(Buffer.from(base64Data, 'base64'), {
        metadata: {
          contentType: 'image/png',
        },
      });

      const { setObjectAclPolicy } = await import('./objectAcl');
      await setObjectAclPolicy(file, {
        owner: userId,
        visibility: 'private',
      });

      const normalizedPath = `/objects/uploads/${imageId}.png`;

      await storage.saveUserImage({
        userId,
        objectPath: normalizedPath,
        originalPrompt: prompt || null,
      });

      res.json({ success: true, objectPath: normalizedPath });
    } catch (error: any) {
      console.error('Error saving image:', error);
      res.status(500).json({ error: error.message || 'Failed to save image' });
    }
  });

  app.get('/api/user-images', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const images = await storage.getUserImages(userId);
      res.json(images);
    } catch (error: any) {
      console.error('Error fetching user images:', error);
      res.status(500).json({ error: error.message || 'Failed to fetch images' });
    }
  });

  app.get('/objects/:objectPath(*)', isAuthenticated, async (req: any, res) => {
    try {
      const { ObjectStorageService, ObjectNotFoundError } = await import('./objectStorage');
      const { ObjectPermission } = await import('./objectAcl');
      
      const userId = req.user.claims.sub;
      const objectStorageService = new ObjectStorageService();
      
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      
      if (!canAccess) {
        return res.sendStatus(403);
      }
      
      objectStorageService.downloadObject(objectFile, res);
    } catch (error: any) {
      console.error('Error accessing object:', error);
      if (error.name === 'ObjectNotFoundError') {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.use(
    createProxyMiddleware({
      target: `http://localhost:${NEXT_PORT}`,
      changeOrigin: true,
      ws: true,
    })
  );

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
