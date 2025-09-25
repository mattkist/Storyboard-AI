import React from 'react';
import type { Story } from '../types';
import Button from './Button';
import Scene from './Scene';
import Spinner from './Spinner';

interface StoryDetailProps {
  story: Story;
  onBack: () => void;
  onStoryUpdate: (storyId: string, updater: (story: Story) => Story) => Promise<void>;
  isLoading: boolean;
}

const StoryDetail: React.FC<StoryDetailProps> = ({ story, onBack, onStoryUpdate, isLoading }) => {
  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <Button onClick={onBack}>&larr; Voltar</Button>
        <h1 className="text-3xl md:text-4xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 break-all">{story.title}</h1>
        <div className="w-24"></div> {/* Spacer */}
      </header>

      {isLoading && (
        <div className="flex flex-col items-center justify-center bg-gray-800 p-8 rounded-lg border border-gray-700">
          <Spinner />
          <p className="mt-4 text-lg text-gray-300">A mágica está acontecendo...</p>
          <p className="text-gray-400">Gerando as imagens da sua estória. Isso pode levar alguns minutos.</p>
        </div>
      )}

      <div className="space-y-12">
        {story.scenes.map((scene, index) => (
          <Scene
            key={scene.id}
            scene={scene}
            storyId={story.id}
            onStoryUpdate={onStoryUpdate}
            baseCharacterImage={index === 0 ? story.characterImage : story.scenes[index - 1]?.images[story.scenes[index - 1].images.length - 1]?.url ?? story.characterImage}
            extraPrompt={story.extraPrompt}
          />
        ))}
      </div>
    </div>
  );
};

export default StoryDetail;