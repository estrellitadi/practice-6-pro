import './style.css';
import { App } from './ui/App';
import { LocalStorage } from './storage/LocalStorage';

const storage = new LocalStorage('shortened_links', 3, 1000);
const app = new App(storage);

void app.init();

const form = document.getElementById('linkForm') as HTMLFormElement;
const urlInput = document.getElementById('urlInput') as HTMLInputElement;
const errorMsg = document.getElementById('errorMsg') as HTMLDivElement;
const loader = document.getElementById('loader') as HTMLDivElement;
const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  if (app.getIsSubmitting()) return;
  
  const rawUrl = urlInput.value.trim();
  errorMsg.textContent = '';

  try {
    loader.style.display = 'block';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Сохранение...';
    
    await app.addLink(rawUrl);
    urlInput.value = '';
  } catch (error) {
    errorMsg.textContent = error instanceof Error ? error.message : 'Неизвестная ошибка';
  } finally {
    loader.style.display = 'none';
    submitBtn.disabled = false;
    submitBtn.textContent = 'Сократить';
  }
});

async function checkRedirect() {
  const hash = window.location.hash;
  if (hash.startsWith('#go/')) {
    const code = hash.replace('#go/', '');
    const targetUrl = await app.handleRedirect(code);
    
    if (targetUrl) {
      window.location.href = targetUrl;
    } else {
      alert('Ссылка не найдена');
      window.location.hash = '';
    }
  }
}

window.addEventListener('hashchange', checkRedirect);
checkRedirect();