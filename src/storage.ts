import { LinkItem } from './types';

const STORAGE_KEY = 'shortened_links';

export function getLinks(): LinkItem[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveLinkAsync(link: LinkItem): Promise<LinkItem> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // ВОСПРОИЗВОДИМЫЙ СБОЙ для проверки (требование преподавателя)
      if (link.originalUrl.includes('error')) {
        reject(new Error('Симуляция ошибки сети: сервер недоступен'));
        return;
      }
      
      const links = getLinks();
      links.push(link);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
      resolve(link);
    }, 800); // Имитация задержки сети
  });
}
