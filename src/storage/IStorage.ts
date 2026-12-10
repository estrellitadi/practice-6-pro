import { LinkItemDTO } from '../domain/LinkItem';

export interface IStorage {
  load(): Promise<LinkItemDTO[]>;
  save(links: LinkItemDTO[]): Promise<void>;
}
