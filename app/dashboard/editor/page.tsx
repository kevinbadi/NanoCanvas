'use client';

import { useState } from 'react';

export default function EditorPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setEditedImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!selectedImage || !prompt) {
      setError('Please upload an image and enter a prompt');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/edit-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: selectedImage, prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to edit image');
        setLoading(false);
        return;
      }

      setEditedImage(data.image);
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-6 max-w-7xl mx-auto w-full">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">AI Image Editor</h1>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Upload Image</h2>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
            
            {selectedImage && (
              <div className="mt-4">
                <img
                  src={selectedImage}
                  alt="Selected"
                  className="w-full rounded-lg"
                />
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Edit Instructions</h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want to change... e.g., 'Make the sky purple and add stars' or 'Remove the background' or 'Add a vintage filter'"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg h-32 resize-none"
            />

            {error && (
              <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              onClick={handleEdit}
              disabled={loading || !selectedImage || !prompt}
              className="w-full mt-4 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Editing...' : 'Edit with AI'}
            </button>
          </div>

          <div className="bg-indigo-50 p-4 rounded-lg">
            <h3 className="font-semibold text-indigo-900 mb-2">💡 Example Prompts</h3>
            <ul className="text-sm text-indigo-700 space-y-1">
              <li>• Turn this into a 16-bit video game character</li>
              <li>• Change the background to a sunset beach</li>
              <li>• Make it look like a watercolor painting</li>
              <li>• Remove the person in the background</li>
              <li>• Add a bokeh blur effect to the background</li>
            </ul>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Edited Result</h2>
          {editedImage ? (
            <div>
              <img
                src={editedImage}
                alt="Edited"
                className="w-full rounded-lg"
              />
              <button
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = editedImage;
                  link.download = 'edited-image.png';
                  link.click();
                }}
                className="w-full mt-4 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition"
              >
                Download Image
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
              <p className="text-gray-500">
                {loading ? 'Generating edited image...' : 'Your edited image will appear here'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
