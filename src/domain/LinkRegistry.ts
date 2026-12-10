import { LinkItem } from './LinkItem';

export class LinkRegistry {
  private links: Map<string, LinkItem>;

  constructor(links: LinkItem[] = []) {
    this.links = new Map(links.map(link => [link.id, link]));
  }

  add(link: LinkItem): void {
    if (this.links.has(link.id)) {
      throw new Error(`Ссылка с ID ${link.id} уже существует`);
    }
    this.links.set(link.id, link);
  }

  remove(id: string): void {
    if (!this.links.has(id)) {
      throw new Error(`Ссылка с ID ${id} не найдена`);
    }
    this.links.delete(id);
  }

  getByCode(shortCode: string): LinkItem | undefined {
    for (const link of this.links.values()) {
      if (link.shortCode === shortCode) {
        return link;
      }
    }
    return undefined;
  }

  getByUrl(originalUrl: string): LinkItem | undefined {
    for (const link of this.links.values()) {
      if (link.originalUrl === originalUrl) {
        return link;
      }
    }
    return undefined;
  }

  getAll(): LinkItem[] {
    return Array.from(this.links.values());
  }

  sortByDate(): LinkItem[] {
    return this.getAll().sort((a, b) => b.createdAt - a.createdAt);
  }

  sortByClicks(): LinkItem[] {
    return this.getAll().sort((a, b) => b.clicks - a.clicks);
  }

  hasCode(shortCode: string): boolean {
    return this.getByCode(shortCode) !== undefined;
  }

  hasUrl(originalUrl: string): boolean {
    return this.getByUrl(originalUrl) !== undefined;
  }

  size(): number {
    return this.links.size;
  }
}
