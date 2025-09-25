
export interface Image {
  id: string;
  url: string; // base64 string
}

export interface Scene {
  id: string;
  paragraph: string;
  images: Image[];
}

export interface Story {
  id:string;
  title: string;
  script: string;
  characterImage: string; // base64 string
  extraPrompt: string;
  scenes: Scene[];
  isProcessed: boolean;
  createdAt: string;
}
