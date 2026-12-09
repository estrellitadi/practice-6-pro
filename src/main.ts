import { LinkItem, AsyncState } from './types';
import { isValidUrl, generateShortCode } from './validator';
import { getLinks, saveLinkAsync } from './storage';
import './style.css';

function buildShortUrl(shortCode: string): string {
  return `${window.location.origin}${window.location.pathname}#go/${shortCode}`;
}


// --- Роутинг для редиректа ---
function checkRedirect() {
  const hash = window.location.hash; 
  if (hash.startsWith('#go/')) {
    const code = hash.replace('#go/', '');
    const links = getLinks();
    const target = links.find(l => l.shortCode === code);
    
    if (target) {
      target.clicks += 1;
      localStorage.setItem('shortened_links', JSON.stringify(links));
      window.location.href = target.originalUrl;
    } else {
      alert('Ссылка не найдена');
      window.location.hash = '';
    }
  }
}
window.addEventListener('hashchange', checkRedirect);
checkRedirect();

// --- UI Логика ---
const form = document.getElementById('linkForm') as HTMLFormElement;
const urlInput = document.getElementById('urlInput') as HTMLInputElement;
const errorMsg = document.getElementById('errorMsg') as HTMLDivElement;
const loader = document.getElementById('loader') as HTMLDivElement;
const listContainer = document.getElementById('linkList') as HTMLDivElement;

let currentState: AsyncState = 'idle';

function renderState() {
  loader.style.display = currentState === 'loading' ? 'block' : 'none';
  errorMsg.textContent = '';
}

function renderList() {
  const links = getLinks();
  const sortedLinks = [...links].sort((a, b) => b.createdAt - a.createdAt);

  listContainer.innerHTML = sortedLinks.map(link => `
    <div style="border: 1px solid #939393; padding: 10px; margin: 10px 0;">
      <p><strong>Короткая:</strong> <a href="#go/${link.shortCode}" target="_blank">${window.location.origin}${window.location.pathname}#go/${link.shortCode}</a></p>
      <p><strong>Оригинал:</strong> ${link.originalUrl}</p>
      <p><strong>Переходов по ссылке:</strong> ${link.clicks}</p>
    </div>
  `).join('');
}



form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const rawUrl = urlInput.value.trim();

  if (!isValidUrl(rawUrl)) {
    errorMsg.textContent = 'Ошибка: Введите корректный URL, начинающийся с http:// или https://';
    return;
  }

  currentState = 'loading';
  renderState();

  const newLink: LinkItem = {
    id: crypto.randomUUID(),
    originalUrl: rawUrl,
    shortCode: generateShortCode(),
    createdAt: Date.now(),
    clicks: 0
  };

  try {
    await saveLinkAsync(newLink);
    currentState = 'success';
    urlInput.value = '';
    renderList();
  } catch (err) {
    currentState = 'error';
    errorMsg.textContent = err instanceof Error ? err.message : 'Неизвестная ошибка';
  } finally {
    currentState = 'idle';
    renderState();
  }
});

// Инициализация
renderList();