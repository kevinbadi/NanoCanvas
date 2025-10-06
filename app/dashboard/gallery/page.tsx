'use client';

export default function GalleryPage() {
  return (
    <div className="flex-1 p-6 max-w-7xl mx-auto w-full">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Edited Images</h1>

      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🖼️</div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Edited Images Yet</h2>
          <p className="text-gray-600 mb-6">
            Start editing images in the Image Editor to see them here
          </p>
          <a
            href="/dashboard/editor"
            className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            Go to Editor
          </a>
        </div>
      </div>
    </div>
  );
}
