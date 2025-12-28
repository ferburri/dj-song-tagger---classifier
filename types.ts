
export interface Song {
  id: string;
  originalFileName: string;
  standardizedName?: string; // Format: Artist - Title (Mix)
  artist: string;
  title: string;
  version?: string; // Remix, Edit, Original, etc.
  suggestedTags?: {
    genre: string;
    year?: string;
    label?: string;
    bpm?: number;
  };
  status: 'pending' | 'processing' | 'completed' | 'error';
  suggestedPath?: string;
  reasoning?: string;
}

export interface GenreMapping {
  [key: string]: string;
}

export interface ProcessingResponse {
  standardizedName: string;
  artist: string;
  title: string;
  version: string;
  suggestedTags: {
    genre: string;
    year: string;
    label: string;
    bpm: number;
  };
  suggestedPath: string;
  reasoning: string;
}
