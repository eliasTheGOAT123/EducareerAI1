export interface NewsSource {
  title: string;
  url: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  category: string;
  imageSeed: number;
  sources: NewsSource[];
  publishedTime?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isThinking?: boolean;
}

export type Category = 'General' | 'Politics' | 'Economy' | 'Sports' | 'Technology' | 'Culture' | 'Health';

export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}