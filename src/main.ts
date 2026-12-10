import { LinkItem, AsyncState } from './types';
import { isValidUrl, generateUniqueShortCode } from './validator';
import { getLinks, saveLinkAsync, incrementClicks, deleteLink } from './storage';
import './style.css';

// --- Роутинг для редиректа ---
function checkRedirect() {
  const hash = window.location.hash; 
  if (hash.startsWith('#go/')) {
    const code = hash.replace('#go/', '');
    const links = getLinks();
    const target = links.find(l => l.shortCode === code);
    
    if (target) {
      incrementClicks(code); // Делегируем работу со storage модулю storage
      window.location.href = target.originalUrl;
    } else {
      alert('Ссылка не найдена или была удалена');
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

  if (sortedLinks.length === 0) {
    listContainer.innerHTML = '<p class="empty-message">Пока нет созданных ссылок</p>';
    return;
  }

  listContainer.innerHTML = sortedLinks.map(link => `
    <div class="link-card">
      <div class="link-info">
        <p><strong>Короткая:</strong> <a href="#go/${link.shortCode}" target="_blank" class="short-url">${window.location.origin}${window.location.pathname}#go/${link.shortCode}</a></p>
        <p><strong>Оригинал:</strong> <span class="original-url">${link.originalUrl}</span></p>
        <p><strong>Переходов:</strong> ${link.clicks}</p>
      </div>
      <button class="delete-btn" data-id="${link.id}">Удалить</button>
    </div>
  `).join('');

  // Навешиваем обработчики на кнопки удаления
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = (e.target as HTMLButtonElement).dataset.id;
      if (id) {
        deleteLink(id);
        renderList();
      }
    });
  });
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

  const existingLinks = getLinks();
  const newLink: LinkItem = {
    id: crypto.randomUUID(),
    originalUrl: rawUrl,
    shortCode: generateUniqueShortCode(existingLinks), // Используем безопасную генерацию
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