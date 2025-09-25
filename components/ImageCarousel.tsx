
import React, { useState } from 'react';
import type { Image } from '../types';
import ImageModal from './ImageModal';
import Spinner from './Spinner';

interface ImageCarouselProps {
  images: Image[];
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({ images }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (!images || images.length === 0) {
    return (
      <div className="h-32 flex items-center justify-center bg-gray-700/50 rounded-md border-2 border-dashed border-gray-600">
          <div className="text-center text-gray-400">
              <Spinner small />
              <p className="mt-2 text-sm">Aguardando imagem...</p>
          </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex overflow-x-auto space-x-3 pb-2 -mx-1 px-1">
        {images.map(image => (
          <div key={image.id} className="flex-shrink-0">
            <img
              src={image.url}
              alt="Generated scene"
              className="w-32 h-32 object-cover rounded-md cursor-pointer border-2 border-gray-700 hover:border-purple-500 transition-all duration-200"
              onClick={() => setSelectedImage(image.url)}
            />
          </div>
        ))}
      </div>
      {selectedImage && <ImageModal imageUrl={selectedImage} onClose={() => setSelectedImage(null)} />}
    </>
  );
};

export default ImageCarousel;
