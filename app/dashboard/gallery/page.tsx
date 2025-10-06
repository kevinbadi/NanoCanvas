'use client';

import { useEffect, useState, useRef } from 'react';

interface UserImage {
  id: string;
  userId: string;
  objectPath: string;
  originalPrompt: string | null;
  createdAt: string;
}

interface ImageWithBlob extends UserImage {
  blobUrl: string;
}

export default function GalleryPage() {
  const [images, setImages] = useState<ImageWithBlob[]>([]);
  const [loading, setLoading] = useState(true);
  const blobUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    fetchImages();
    
    return () => {
      blobUrlsRef.current.forEach(url => {
        window.URL.revokeObjectURL(url);
      });
      blobUrlsRef.current = [];
    };
  }, []);

  const fetchImages = async () => {
    try {
      const response = await fetch('/api/user-images', {
        credentials: 'include',
      });

      if (response.ok) {
        const data: UserImage[] = await response.json();
        
        blobUrlsRef.current.forEach(url => {
          window.URL.revokeObjectURL(url);
        });
        blobUrlsRef.current = [];
        
        const imagesWithBlobs = await Promise.all(
          data.map(async (img) => {
            try {
              const imgResponse = await fetch(img.objectPath, {
                credentials: 'include',
              });
              
              if (imgResponse.ok) {
                const blob = await imgResponse.blob();
                const blobUrl = window.URL.createObjectURL(blob);
                blobUrlsRef.current.push(blobUrl);
                return { ...img, blobUrl };
              }
            } catch (error) {
              console.error('Error loading image:', error);
            }
            return { ...img, blobUrl: '' };
          })
        );
        
        setImages(imagesWithBlobs);
      }
    } catch (error) {
      console.error('Error fetching images:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (objectPath: string, index: number) => {
    try {
      const response = await fetch(objectPath, {
        credentials: 'include',
      });
      
      if (!response.ok) {
        console.error('Failed to download image');
        return;
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `nano-banana-${index + 1}.png`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Your Gallery</h1>
          <p className="text-gray-600 text-sm">All your AI-edited masterpieces</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12">
          <div className="max-w-md mx-auto text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            
            <h2 className="text-xl font-bold text-gray-900 mb-2">No images yet</h2>
            <p className="text-gray-600 mb-8 leading-relaxed">
              Start creating amazing edits in the Image Editor and save them to see them here.
            </p>
            
            <a
              href="/dashboard/editor"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Start Creating
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Your Gallery</h1>
        <p className="text-gray-600 text-sm">{images.length} saved {images.length === 1 ? 'image' : 'images'}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((image, index) => (
          <div key={image.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
            <div className="aspect-square bg-gray-50 relative">
              {image.blobUrl ? (
                <img
                  src={image.blobUrl}
                  alt={image.originalPrompt || 'Saved image'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            <div className="p-4">
              {image.originalPrompt && (
                <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                  {image.originalPrompt}
                </p>
              )}
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  {new Date(image.createdAt).toLocaleDateString()}
                </p>
                <button
                  onClick={() => handleDownload(image.objectPath, index)}
                  className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs rounded-lg font-medium hover:shadow-md hover:scale-105 transition-all"
                >
                  Download
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
