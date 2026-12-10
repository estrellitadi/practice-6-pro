import { IStorage } from './IStorage';
import { LinkItemDTO } from '../domain/LinkItem';

export class LocalStorage implements IStorage {
  private readonly key: string;
  private readonly maxRetries: number;
  private readonly retryDelay: number;

  constructor(
    key: string = 'shortened_links',
    maxRetries: number = 3,
    retryDelay: number = 1000
  ) {
    this.key = key;
    this.maxRetries = maxRetries;
    this.retryDelay = retryDelay;
  }

  async load(): Promise<LinkItemDTO[]> {
    return this.withRetry(async () => {
      const data = localStorage.getItem(this.key);
      if (!data) return [];
      
      try {
        const parsed = JSON.parse(data);
        if (!Array.isArray(parsed)) {
          throw new Error('Некорректный формат данных');
        }
        return parsed;
      } catch (error) {
        throw new Error('Данные повреждены: ' + (error instanceof Error ? error.message : 'неизвестная ошибка'));
      }
    });
  }

  async save(links: LinkItemDTO[]): Promise<void> {
    return this.withRetry(async () => {
      try {
        localStorage.setItem(this.key, JSON.stringify(links));
      } catch (error) {
        throw new Error('Не удалось сохранить: ' + (error instanceof Error ? error.message : 'неизвестная ошибка'));
      }
    });
  }

  private async withRetry<T>(operation: () => Promise<T>): Promise<T> {
    let lastError: Error | undefined;
    
    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Неизвестная ошибка');
        if (attempt < this.maxRetries - 1) {
          await this.delay(this.retryDelay * Math.pow(2, attempt));
        }
      }
    }
    
    throw lastError || new Error('Операция не удалась после нескольких попыток');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
