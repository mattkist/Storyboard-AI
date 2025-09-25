
import React from 'react';

interface ImageModalProps {
  imageUrl: string;
  onClose: () => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ imageUrl, onClose }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `storyboard-image-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 p-4 rounded-lg shadow-2xl max-w-4xl max-h-[90vh] relative animate-fade-in"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the modal content
      >
        <button 
          onClick={onClose} 
          className="absolute -top-3 -right-3 bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold z-10 hover:bg-red-700"
        >
          &times;
        </button>
        <img src={imageUrl} alt="Enlarged view" className="max-w-full max-h-[75vh] object-contain rounded" />
        <div className="mt-4 text-center">
          <button 
            onClick={handleDownload} 
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded-md transition-colors duration-200"
          >
            Baixar Imagem
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
