import { LinkItem } from './types';

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function generateUniqueShortCode(existingLinks: LinkItem[]): string {
  let code: string;
  do {
    code = Math.random().toString(36).substring(2, 8);
  } while (existingLinks.some(link => link.shortCode === code));
  return code;
}