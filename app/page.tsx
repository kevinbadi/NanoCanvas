import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white">
      <nav className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="text-2xl font-bold text-indigo-600">Nano Banana</div>
        <div className="space-x-4">
          <Link href="/auth/signin" className="text-gray-700 hover:text-indigo-600">
            Sign In
          </Link>
          <Link 
            href="/auth/signup" 
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            AI-Powered Image Editing
            <span className="block text-indigo-600 mt-2">Made Simple</span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Transform your images with natural language using Google's Gemini 2.5 Flash Image (Nano Banana). 
            Edit, enhance, and create stunning visuals in seconds.
          </p>

          <div className="flex gap-4 justify-center mb-16">
            <Link 
              href="/auth/signup" 
              className="bg-indigo-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition"
            >
              Start Editing Free
            </Link>
            <Link 
              href="/auth/signin" 
              className="bg-white text-indigo-600 px-8 py-4 rounded-lg text-lg font-semibold border-2 border-indigo-600 hover:bg-indigo-50 transition"
            >
              Sign In
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <div className="bg-white p-8 rounded-xl shadow-md">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-semibold mb-2">Natural Language Editing</h3>
              <p className="text-gray-600">
                Simply describe what you want to change, and AI does the rest
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-2">Lightning Fast</h3>
              <p className="text-gray-600">
                Generate and edit images in seconds with Google's cutting-edge AI
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md">
              <div className="text-4xl mb-4">🖼️</div>
              <h3 className="text-xl font-semibold mb-2">Consistent Results</h3>
              <p className="text-gray-600">
                Maintain character and scene consistency across multiple edits
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="container mx-auto px-4 py-8 mt-20 border-t border-gray-200">
        <p className="text-center text-gray-600">
          Powered by Google's Gemini 2.5 Flash Image (Nano Banana)
        </p>
      </footer>
    </div>
  );
}
