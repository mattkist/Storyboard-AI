import React, { useState } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import type { Story, Scene as SceneType } from '../types';
import ImageCarousel from './ImageCarousel';
import Spinner from './Spinner';

interface SceneProps {
  scene: SceneType;
  storyId: string;
  onStoryUpdate: (storyId: string, updater: (story: Story) => Story) => Promise<void>;
  baseCharacterImage: string;
  extraPrompt: string;
}

const Scene: React.FC<SceneProps> = ({ scene, storyId, onStoryUpdate, baseCharacterImage, extraPrompt }) => {
  const [newPrompt, setNewPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const handleGenerateNewImage = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const fullPrompt = `Generate a single illustration for a children's storybook. Aspect Ratio  16:9. This is not a comic book, so the image must NOT contain any text, speech bubbles, or panel layouts. Maintain character consistency from the provided reference image. The scene description is: "${scene.paragraph}". ${extraPrompt}. Additional instructions: ${newPrompt}`;
      
      const lastImage = scene.images.length > 0 ? scene.images[scene.images.length - 1].url : baseCharacterImage;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
            parts: [
                { inlineData: { data: lastImage.split(',')[1], mimeType: 'image/png' } },
                { text: fullPrompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });

      let newImageBase64: string | null = null;
      for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
              newImageBase64 = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
              break;
          }
      }

      if (newImageBase64) {
        const newImage = { id: Date.now().toString(), url: newImageBase64 };
        await onStoryUpdate(storyId, (story) => {
            const updatedScenes = story.scenes.map(s => {
                if (s.id === scene.id) {
                    return { ...s, images: [...s.images, newImage] };
                }
                return s;
            });
            return { ...story, scenes: updatedScenes };
        });
        setNewPrompt('');
      } else {
        throw new Error("Failed to extract image from API response.");
      }
    } catch (err) {
      console.error("Failed to generate new image:", err);
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
      <p className="text-gray-300 leading-relaxed mb-4">{scene.paragraph}</p>
      
      <ImageCarousel images={scene.images} />
      
      {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

      <div className="mt-4 flex items-center gap-2">
        <input
          type="text"
          value={newPrompt}
          // FIX: Corrected typo from e.targe to e.target
          onChange={(e) => setNewPrompt(e.target.value)}
          placeholder="Adicionar instruções (ex: 'adicionar um chapéu azul')"
          className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          disabled={isGenerating}
        />
        <button
          onClick={handleGenerateNewImage}
          disabled={isGenerating || !newPrompt.trim()}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isGenerating ? <Spinner small /> : "Gerar"}
        </button>
      </div>
    </div>
  );
};

export default Scene;
