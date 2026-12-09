export interface LinkItem {
  id: string;
  originalUrl: string;
  shortCode: string;
  createdAt: number;
  clicks: number;
}

export type AsyncState = 'idle' | 'loading' | 'success' | 'error';