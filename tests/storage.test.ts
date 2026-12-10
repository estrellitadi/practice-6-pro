import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { LocalStorage } from '../src/storage/LocalStorage';
import { LinkItemDTO } from '../src/domain/LinkItem';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
  };
}

describe('LocalStorage', () => {
  let storage: LocalStorage;
  let memoryStorage: ReturnType<typeof createMemoryStorage>;
  const key = 'test_links';

  beforeEach(() => {
    memoryStorage = createMemoryStorage();
    vi.stubGlobal('localStorage', memoryStorage);
    storage = new LocalStorage(key, 1, 100);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('возвращает пустой массив при отсутствии данных', async () => {
    const result = await storage.load();
    expect(result).toEqual([]);
  });

  it('сохраняет и загружает ссылки', async () => {
    const links: LinkItemDTO[] = [
      { id: '1', originalUrl: 'https://example.com', shortCode: 'abc', createdAt: 1000, clicks: 0 }
    ];
    
    await storage.save(links);
    const loaded = await storage.load();
    
    expect(loaded).toEqual(links);
  });

  it('обрабатывает повреждённые данные', async () => {
    memoryStorage.setItem(key, 'invalid json');
    
    await expect(storage.load()).rejects.toThrow('Данные повреждены');
  });

  it('обрабатывает некорректный формат', async () => {
    memoryStorage.setItem(key, '"not an array"');
    
    await expect(storage.load()).rejects.toThrow('Некорректный формат');
  });
});
