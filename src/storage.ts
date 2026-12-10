import { LinkItem } from './types';

const STORAGE_KEY = 'shortened_links';

export function getLinks(): LinkItem[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveLinksToStorage(links: LinkItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

export function saveLinkAsync(link: LinkItem): Promise<LinkItem> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (link.originalUrl.includes('error')) {
        reject(new Error('Симуляция ошибки сети: сервер недоступен'));
        return;
      }
      
      const links = getLinks();
      links.push(link);
      saveLinksToStorage(links);
      resolve(link);
    }, 800); // Имитация задержки сети
  });
}

export function incrementClicks(shortCode: string): void {
  const links = getLinks();
  const target = links.find(l => l.shortCode === shortCode);
  if (target) {
    target.clicks += 1;
    saveLinksToStorage(links);
  }
}

// Бонусная функция для защиты проекта
export function deleteLink(id: string): void {
  const links = getLinks().filter(link => link.id !== id);
  saveLinksToStorage(links);
}