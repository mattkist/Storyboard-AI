import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import type { Story } from './types';
import { db } from './db';
import { fileToBase64 } from './utils/fileUtils';
import Home from './components/Home';
import StoryDetail from './components/StoryDetail';

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

const App: React.FC = () => {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  useEffect(() => {
    const fetchStories = async () => {
      setIsLoading(true);
      try {
        const storiesFromDB = await db.stories.orderBy('createdAt').reverse().toArray();
        setStories(storiesFromDB);
      } catch (e) {
        console.error("Failed to load stories from database", e);
        setError("Não foi possível carregar suas estórias salvas.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStories();
  }, []);
  
  const handleStoryUpdate = useCallback(async (storyId: string, updater: (story: Story) => Story) => {
    try {
        const storyToUpdate = await db.stories.get(storyId);
        if (!storyToUpdate) return;
        
        const updatedStory = updater(storyToUpdate);
        await db.stories.put(updatedStory);
        
        setStories(prevStories =>
            prevStories.map(s => (s.id === storyId ? updatedStory : s))
        );
    } catch (e) {
        console.error("Failed to update story in DB", e);
        setError("Falha ao salvar as alterações na estória.");
    }
  }, []);


  const processStory = useCallback(async (storyId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      let storyToProcess = stories.find(s => s.id === storyId);
      if (!storyToProcess || storyToProcess.isProcessed) {
        setIsLoading(false);
        return;
      }
      
      if (!storyToProcess.title.trim()) {
        const titlePrompt = `Generate a single, short, and creative title for a children's story. For the title, please use the same Language used in the story.  Respond with only the title itself, without any introductory text, explanations, or quotation marks. The story starts with: "${storyToProcess.script.substring(0, 150)}..."`;
        const titleResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: titlePrompt
        });
        const newTitle = titleResponse.text.replace(/"/g, '').trim();
        await handleStoryUpdate(storyId, (story) => ({...story, title: newTitle}));
      }

      const initialCharacterImage = storyToProcess.characterImage;
      const scenesToProcess = storyToProcess.scenes;

      for (let i = 0; i < scenesToProcess.length; i++) {
          // Re-fetch the latest story state from React state before each generation
          const currentStoryState = stories.find(s => s.id === storyId);
          if(!currentStoryState) throw new Error("Story disappeared during processing");

          const scene = currentStoryState.scenes[i];
          if (scene.images.length > 0) continue;

          const previousScene = i > 0 ? currentStoryState.scenes[i - 1] : null;
          const referenceImage = previousScene?.images?.[previousScene.images.length - 1]?.url ?? initialCharacterImage;

          if (!referenceImage) throw new Error("Character reference image is missing.");

          const fullPrompt = `Generate a single illustration for a children's storybook. Aspect Ratio  16:9. This is not a comic book, so the image must NOT contain any text, speech bubbles, or panel layouts. Maintain character consistency from the provided reference image. The scene description is: "${scene.paragraph}". ${currentStoryState.extraPrompt}`;
          
          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash-image-preview',
              contents: { parts: [{ inlineData: { data: referenceImage.split(',')[1], mimeType: 'image/png' } }, { text: fullPrompt }] },
              config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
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
              await handleStoryUpdate(storyId, (story) => ({
                ...story,
                scenes: story.scenes.map(sc => sc.id === scene.id ? { ...sc, images: [newImage] } : sc)
              }));
          } else {
               throw new Error(`Failed to generate image for paragraph: ${scene.paragraph.substring(0, 30)}...`);
          }
          
          if (i < scenesToProcess.length - 1) {
            await delay(2000);
          }
      }
      
      await handleStoryUpdate(storyId, story => ({ ...story, isProcessed: true }));

    } catch (err) {
      console.error("Error processing story:", err);
       let message = "An unknown error occurred during story processing.";
        if (err instanceof Error) {
            try {
                const parsedError = JSON.parse(err.message);
                if (parsedError?.error?.message) {
                    message = `API Error: ${parsedError.error.message}`;
                } else {
                    message = err.message;
                }
            } catch (parseErr) {
                message = err.message;
            }
        }
        setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [stories, ai, handleStoryUpdate]);
  

  useEffect(() => {
    const story = stories.find(s => s.id === selectedStoryId);
    if (story && !story.isProcessed && story.scenes.length > 0) {
      processStory(story.id);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStoryId]);

  const handleCreateStory = async (title: string, script: string, characterImage: File | null, extraPrompt: string) => {
    if (!script.trim() || !characterImage) {
      setError("Script and character image are required.");
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      const characterImageBase64 = await fileToBase64(characterImage);
      const paragraphs = script.trim().split(/\n+/).filter(p => p.trim().length > 0);
      
      const newStory: Story = {
        id: Date.now().toString(),
        title,
        script,
        characterImage: characterImageBase64,
        extraPrompt,
        scenes: paragraphs.map(p => ({ id: Date.now().toString() + p.slice(0, 10), paragraph: p, images: [] })),
        isProcessed: false,
        createdAt: new Date().toISOString(),
      };

      await db.stories.add(newStory);
      setStories(prev => [newStory, ...prev]);
      setSelectedStoryId(newStory.id);
    } catch (err) {
       setError("Failed to create story. Please check the inputs.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleSelectStory = (storyId: string) => {
    setError(null);
    setSelectedStoryId(storyId);
  };
  
  const handleBackToHome = () => {
    setSelectedStoryId(null);
  };

  const handleDeleteStory = async (storyId: string) => {
    try {
      await db.stories.delete(storyId);
      setStories(stories.filter(s => s.id !== storyId));
      if (selectedStoryId === storyId) {
        setSelectedStoryId(null);
      }
    } catch (e) {
      console.error("Failed to delete story", e);
      setError("Failed to delete the story from the database.");
    }
  };

  const selectedStory = stories.find(s => s.id === selectedStoryId);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <div className="container mx-auto p-4 md:p-8">
        {!selectedStory ? (
          <Home
            stories={stories}
            onCreateStory={handleCreateStory}
            onSelectStory={handleSelectStory}
            onDeleteStory={handleDeleteStory}
            isLoading={isLoading}
            error={error}
          />
        ) : (
          <StoryDetail
            story={selectedStory}
            onBack={handleBackToHome}
            onStoryUpdate={handleStoryUpdate}
            isLoading={isLoading && !selectedStory.isProcessed}
          />
        )}
      </div>
    </div>
  );
};

export default App;