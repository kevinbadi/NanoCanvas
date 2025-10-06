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
        setError('');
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
        credentials: 'include',
        body: JSON.stringify({ image: selectedImage, prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = '/api/login';
          return;
        }
        setError(data.error || 'Failed to edit image');
        setLoading(false);
        return;
      }

      setEditedImage(data.result);
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const examplePrompts = [
    "Make the sky purple with stars",
    "Add a vintage film filter",
    "Remove the background",
    "Make it look like a watercolor painting",
    "Change to black and white",
  ];

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">AI Image Editor</h1>
            <p className="text-gray-600 text-sm">Transform your images with natural language</p>
          </div>

          <div className="flex-1 grid grid-cols-2 gap-6 min-h-0">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Original Image</h2>
              </div>
              <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 relative">
                {selectedImage ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img
                      src={selectedImage}
                      alt="Original"
                      className="max-w-full max-h-full object-contain rounded-lg shadow-md"
                    />
                  </div>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center gap-4 p-12 border-2 border-dashed border-gray-300 rounded-2xl hover:border-purple-400 hover:bg-purple-50/50 transition-all">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-900 font-semibold mb-1">Click to upload</p>
                      <p className="text-sm text-gray-500">or drag and drop</p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">AI Edited Result</h2>
                {editedImage && (
                  <button
                    onClick={async () => {
                      try {
                        const response = await fetch('/api/save-image', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({ 
                            image: editedImage,
                            prompt: prompt 
                          }),
                        });

                        const data = await response.json();

                        if (response.ok) {
                          alert('Image saved successfully! View it in your Gallery.');
                        } else {
                          alert(data.error || 'Failed to save image');
                        }
                      } catch (err) {
                        alert('An error occurred while saving');
                      }
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm rounded-lg font-medium hover:shadow-md hover:scale-105 transition-all"
                  >
                    Save Image?
                  </button>
                )}
              </div>
              <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
                {editedImage ? (
                  <div className="relative w-full h-full flex flex-col items-center justify-center gap-4">
                    <img
                      src={editedImage}
                      alt="Edited"
                      className="max-w-full max-h-full object-contain rounded-lg shadow-md"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 text-gray-400">
                    {loading ? (
                      <>
                        <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                        <p className="text-sm font-medium text-gray-600">Creating magic...</p>
                      </>
                    ) : (
                      <>
                        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                        </svg>
                        <p className="text-sm">Your edited image will appear here</p>
                      </>
                    )}
                  </div>
                )}
              </div>
              {editedImage && (
                <div className="px-6 py-4 border-t border-gray-100">
                  <button
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = editedImage;
                      link.download = 'nano-banana-edit.png';
                      link.click();
                    }}
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg hover:scale-[1.02] transition-all"
                  >
                    Download Image
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-1">Edit Instructions</h3>
            <p className="text-xs text-gray-500">Describe what you want to change</p>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="mb-6">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g., Make the sky purple and add stars..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none resize-none h-32 text-sm"
              />
            </div>

            {error && (
              <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
                {error}
              </div>
            )}

            <button
              onClick={handleEdit}
              disabled={loading || !selectedImage || !prompt}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 mb-6"
            >
              {loading ? 'Editing...' : 'Generate Edit'}
            </button>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Example Prompts</p>
              {examplePrompts.map((example, idx) => (
                <button
                  key={idx}
                  onClick={() => setPrompt(example)}
                  className="w-full text-left px-4 py-2.5 bg-gray-50 hover:bg-purple-50 border border-gray-200 hover:border-purple-300 rounded-lg text-sm text-gray-700 hover:text-purple-700 transition-all"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
