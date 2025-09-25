
import React from 'react';
import type { Story } from '../types';

interface StoryCardProps {
  story: Story;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

const StoryCard: React.FC<StoryCardProps> = ({ story, onSelect, onDelete }) => {
  const previewImage = story.scenes[0]?.images[0]?.url || story.characterImage;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Tem certeza que deseja apagar a estória "${story.title}"?`)) {
        onDelete(story.id);
    }
  };

  return (
    <div 
      className="bg-gray-800 rounded-lg overflow-hidden shadow-lg border border-gray-700 cursor-pointer group transform transition-transform duration-300 hover:-translate-y-2"
      onClick={() => onSelect(story.id)}
    >
      <div className="relative">
        <img src={previewImage} alt={story.title} className="w-full h-40 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
        <button 
          onClick={handleDelete}
          className="absolute top-2 right-2 bg-red-600/70 hover:bg-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          title="Apagar estória"
        >
          &times;
        </button>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg truncate text-gray-200" title={story.title}>{story.title || "Estória Sem Título"}</h3>
        <p className="text-sm text-gray-400 mt-1">{new Date(story.createdAt).toLocaleDateString()}</p>
      </div>
    </div>
  );
};

export default StoryCard;
