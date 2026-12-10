import { describe, it, expect } from 'vitest';
import { LinkItem } from '../src/domain/LinkItem';
import { LinkRegistry } from '../src/domain/LinkRegistry';

describe('LinkItem', () => {
  it('создаёт карточку с корректными данными', () => {
    const link = new LinkItem('1', 'https://example.com', 'abc123');
    expect(link.id).toBe('1');
    expect(link.originalUrl).toBe('https://example.com');
    expect(link.shortCode).toBe('abc123');
    expect(link.clicks).toBe(0);
  });

  it('увеличивает счётчик кликов', () => {
    const link = new LinkItem('1', 'https://example.com', 'abc123');
    link.incrementClicks();
    link.incrementClicks();
    expect(link.clicks).toBe(2);
  });

  it('отклоняет некорректные данные', () => {
    expect(() => new LinkItem('', 'https://example.com', 'abc123')).toThrow('ID не может быть пустым');
    expect(() => new LinkItem('1', '', 'abc123')).toThrow('URL не может быть пустым');
    expect(() => new LinkItem('1', 'https://example.com', '')).toThrow('Код не может быть пустым');
  });
});

describe('LinkRegistry', () => {
  it('добавляет и удаляет ссылки', () => {
    const registry = new LinkRegistry();
    const link = new LinkItem('1', 'https://example.com', 'abc123');
    
    registry.add(link);
    expect(registry.size()).toBe(1);
    
    registry.remove('1');
    expect(registry.size()).toBe(0);
  });

  it('находит ссылку по коду', () => {
    const registry = new LinkRegistry();
    const link = new LinkItem('1', 'https://example.com', 'abc123');
    registry.add(link);
    
    expect(registry.getByCode('abc123')).toBe(link);
    expect(registry.getByCode('xyz789')).toBeUndefined();
  });

  it('проверяет дубликаты URL', () => {
    const registry = new LinkRegistry();
    const link = new LinkItem('1', 'https://example.com', 'abc123');
    registry.add(link);
    
    expect(registry.hasUrl('https://example.com')).toBe(true);
    expect(registry.hasUrl('https://other.com')).toBe(false);
  });

  it('сортирует по дате и кликам', () => {
    const registry = new LinkRegistry();
    const link1 = new LinkItem('1', 'https://example1.com', 'abc', 1000, 5);
    const link2 = new LinkItem('2', 'https://example2.com', 'def', 2000, 3);
    
    registry.add(link1);
    registry.add(link2);
    
    expect(registry.sortByDate()[0].id).toBe('2');
    expect(registry.sortByClicks()[0].id).toBe('1');
  });
});