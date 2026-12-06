import { Injectable } from '@angular/core';
import { IDBPDatabase, openDB } from 'idb';
import { HistoryEntry, PantryItem } from './models';

type StoreName = 'items' | 'history';

/** Persistence for items and history. The app uses IndexedDB; tests swap in the memory version. */
export abstract class PantryRepository {
  abstract all<T extends PantryItem | HistoryEntry>(store: StoreName): Promise<T[]>;
  abstract put(store: StoreName, value: PantryItem | HistoryEntry): Promise<void>;
  abstract delete(store: StoreName, id: string): Promise<void>;
  abstract clear(store: StoreName): Promise<void>;
}

export class MemoryPantryRepository extends PantryRepository {
  private readonly data: Record<StoreName, Map<string, PantryItem | HistoryEntry>> = {
    items: new Map(),
    history: new Map(),
  };

  async all<T extends PantryItem | HistoryEntry>(store: StoreName): Promise<T[]> {
    return [...this.data[store].values()].map((v) => structuredClone(v) as T);
  }
  async put(store: StoreName, value: PantryItem | HistoryEntry): Promise<void> {
    this.data[store].set(value.id, structuredClone(value));
  }
  async delete(store: StoreName, id: string): Promise<void> {
    this.data[store].delete(id);
  }
  async clear(store: StoreName): Promise<void> {
    this.data[store].clear();
  }
}

/** IndexedDB on the web and inside the Android WebView: fully offline, no account. */
@Injectable()
export class IdbPantryRepository extends PantryRepository {
  private db?: Promise<IDBPDatabase>;
  private fallback?: MemoryPantryRepository;

  private open(): Promise<IDBPDatabase> {
    this.db ??= openDB('shelf', 1, {
      upgrade(db) {
        db.createObjectStore('items', { keyPath: 'id' });
        db.createObjectStore('history', { keyPath: 'id' });
      },
    });
    return this.db;
  }

  /** Private browsing can block IndexedDB; keep working in memory then. */
  private async run<R>(fn: (db: IDBPDatabase) => Promise<R>, alt: (mem: MemoryPantryRepository) => Promise<R>): Promise<R> {
    if (this.fallback) return alt(this.fallback);
    try {
      return await fn(await this.open());
    } catch (err) {
      console.warn('IndexedDB unavailable, data will not be kept', err);
      this.fallback = new MemoryPantryRepository();
      return alt(this.fallback);
    }
  }

  all<T extends PantryItem | HistoryEntry>(store: StoreName): Promise<T[]> {
    return this.run((db) => db.getAll(store) as Promise<T[]>, (m) => m.all<T>(store));
  }
  put(store: StoreName, value: PantryItem | HistoryEntry): Promise<void> {
    return this.run(async (db) => void (await db.put(store, value)), (m) => m.put(store, value));
  }
  delete(store: StoreName, id: string): Promise<void> {
    return this.run((db) => db.delete(store, id), (m) => m.delete(store, id));
  }
  clear(store: StoreName): Promise<void> {
    return this.run((db) => db.clear(store), (m) => m.clear(store));
  }
}
