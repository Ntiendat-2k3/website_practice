import type { DemoItem, DemoItemInput, DemoItemQuery, DemoItemUpdate, PageMeta } from '@starter/shared';

export interface DemoItemRepository {
  list(ownerId: string, query: DemoItemQuery): Promise<{ items: DemoItem[]; meta: PageMeta }>;
  find(ownerId: string, id: string): Promise<DemoItem | null>;
  create(ownerId: string, input: DemoItemInput): Promise<DemoItem>;
  update(ownerId: string, id: string, input: DemoItemUpdate): Promise<DemoItem | null>;
  delete(ownerId: string, id: string): Promise<boolean>;
}
