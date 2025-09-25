
import React, { useState } from 'react';
import type { Story } from '../types';
import Button from './Button';
import StoryCard from './StoryCard';
import Spinner from './Spinner';

interface HomeProps {
  stories: Story[];
  onCreateStory: (title: string, script: string, characterImage: File | null, extraPrompt: string) => void;
  onSelectStory: (storyId: string) => void;
  onDeleteStory: (storyId: string) => void;
  isLoading: boolean;
  error: string | null;
}

const Home: React.FC<HomeProps> = ({ stories, onCreateStory, onSelectStory, onDeleteStory, isLoading, error }) => {
  const [title, setTitle] = useState('');
  const [script, setScript] = useState('');
  const [characterImage, setCharacterImage] = useState<File | null>(null);
  const [extraPrompt, setExtraPrompt] = useState('');
  const [fileName, setFileName] = useState('Nenhuma imagem selecionada');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (script && characterImage) {
      onCreateStory(title, script, characterImage, extraPrompt);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCharacterImage(e.target.files[0]);
      setFileName(e.target.files[0].name);
    }
  };

  return (
    <div className="space-y-12">
      <header className="text-center">
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">Storyboard AI</h1>
        <p className="mt-4 text-lg text-gray-400">Transforme seus roteiros infantis em estórias visuais mágicas.</p>
      </header>

      <div className="bg-gray-800 rounded-lg p-8 shadow-2xl border border-gray-700">
        <h2 className="text-2xl font-bold mb-6 text-gray-200">Crie sua Estória</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input
              type="text"
              placeholder="Título (opcional, a IA pode criar um)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-md px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
             <div className="flex items-center">
                <label htmlFor="character-upload" className="cursor-pointer bg-gray-700 border border-gray-600 rounded-l-md px-4 py-2 text-gray-300 hover:bg-gray-600">
                    Personagem
                </label>
                <span className="flex-1 bg-gray-700 border-t border-b border-gray-600 px-4 py-2 text-gray-400 truncate">{fileName}</span>
                <input id="character-upload" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </div>
          </div>
          <textarea
            placeholder="Cole seu roteiro aqui. Cada parágrafo será uma cena..."
            value={script}
            onChange={(e) => setScript(e.target.value)}
            className="w-full h-48 bg-gray-700 border border-gray-600 rounded-md px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            required
          />
          <input
            type="text"
            placeholder="Prompt extra (Ex: 'estilo de aquarela', 'cores vibrantes')"
            value={extraPrompt}
            onChange={(e) => setExtraPrompt(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-md px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="text-center">
            <Button type="submit" disabled={isLoading || !script || !characterImage}>
              {isLoading ? <Spinner /> : "Desenhe minha estória"}
            </Button>
          </div>
        </form>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-6 text-gray-200">Sua Coleção</h2>
        {stories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {stories.map(story => (
              <StoryCard key={story.id} story={story} onSelect={onSelectStory} onDelete={onDeleteStory} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-gray-800 rounded-lg border border-dashed border-gray-700">
            <p className="text-gray-400">Você ainda não criou nenhuma estória.</p>
            <p className="text-gray-500 text-sm">Sua coleção aparecerá aqui.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
