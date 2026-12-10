import { LinkItem, LinkItemDTO } from '../domain/LinkItem';
import { LinkRegistry } from '../domain/LinkRegistry';
import { IStorage } from '../storage/IStorage';
import { isValidUrl, generateUniqueCode } from '../validator';
import { escapeHtml } from './helpers';

export class App {
  private registry: LinkRegistry;
  private storage: IStorage;
  private isSubmitting: boolean = false;
  private formDraft: string = '';

  constructor(storage: IStorage) {
    this.storage = storage;
    this.registry = new LinkRegistry();
  }

  async init(): Promise<void> {
    const data = await this.storage.load();
    const links = data.map(dto => LinkItem.fromDTO(dto));
    this.registry = new LinkRegistry(links);
    this.renderList();
    this.restoreFormDraft();
  }

  async addLink(url: string): Promise<void> {
    if (this.isSubmitting) return;
    
    if (!isValidUrl(url)) {
      throw new Error('Введите корректный URL, начинающийся с http:// или https://');
    }

    if (this.registry.hasUrl(url)) {
      throw new Error('Этот URL уже сокращён');
    }

    this.isSubmitting = true;
    this.formDraft = url;
    this.saveFormDraft();

    try {
      const existingCodes = new Set(this.registry.getAll().map(l => l.shortCode));
      const code = generateUniqueCode(existingCodes);
      
      const link = new LinkItem(
        crypto.randomUUID(),
        url,
        code
      );

      this.registry.add(link);
      await this.storage.save(this.registry.getAll().map(l => l.toDTO()));
      
      this.formDraft = '';
      this.clearFormDraft();
      this.renderList();
      
    } finally {
      this.isSubmitting = false;
    }
  }

  async removeLink(id: string): Promise<void> {
    this.registry.remove(id);
    await this.storage.save(this.registry.getAll().map(l => l.toDTO()));
    this.renderList();
  }

  async handleRedirect(code: string): Promise<string | null> {
    const link = this.registry.getByCode(code);
    if (!link) return null;
    
    link.incrementClicks();
    await this.storage.save(this.registry.getAll().map(l => l.toDTO()));
    
    return link.originalUrl;
  }

  renderList(): void {
    const container = document.getElementById('linkList');
    if (!container) return;

    const links = this.registry.sortByDate();
    
    if (links.length === 0) {
      container.innerHTML = '<p class="empty-state">Пока нет сохранённых ссылок</p>';
      return;
    }

    container.innerHTML = links.map(link => `
      <div class="link-card">
        <div class="link-info">
          <p><strong>Короткая:</strong> <a href="#go/${escapeHtml(link.shortCode)}">${escapeHtml(this.buildShortUrl(link.shortCode))}</a></p>
          <p><strong>Оригинал:</strong> ${escapeHtml(link.originalUrl)}</p>
          <p><strong>Переходов:</strong> ${link.clicks}</p>
        </div>
        <button class="delete-btn" data-id="${escapeHtml(link.id)}">Удалить</button>
      </div>
    `).join('');

    container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = (e.target as HTMLElement).dataset.id;
        if (id) await this.removeLink(id);
      });
    });
  }

  private buildShortUrl(shortCode: string): string {
    return `${window.location.origin}${window.location.pathname}#go/${shortCode}`;
  }

  private saveFormDraft(): void {
    sessionStorage.setItem('formDraft', this.formDraft);
  }

  private restoreFormDraft(): void {
    const draft = sessionStorage.getItem('formDraft');
    if (draft) {
      const input = document.getElementById('urlInput') as HTMLInputElement;
      if (input) input.value = draft;
    }
  }

  private clearFormDraft(): void {
    sessionStorage.removeItem('formDraft');
  }

  getIsSubmitting(): boolean {
    return this.isSubmitting;
  }
}
