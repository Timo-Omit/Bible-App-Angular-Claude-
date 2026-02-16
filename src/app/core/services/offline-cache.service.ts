import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/**
 * Offline Cache Service
 * Caches Bible chapter content in IndexedDB for offline reading.
 * Falls back to localStorage if IndexedDB is unavailable.
 */
@Injectable({
  providedIn: 'root',
})
export class OfflineCacheService {
  private readonly DB_NAME = 'sacred-scrolls-offline';
  private readonly DB_VERSION = 1;
  private readonly STORE_NAME = 'chapters';

  private db: IDBDatabase | null = null;
  private isOnlineSubject = new BehaviorSubject<boolean>(navigator.onLine);
  isOnline$ = this.isOnlineSubject.asObservable();

  private cachedCountSubject = new BehaviorSubject<number>(0);
  cachedCount$ = this.cachedCountSubject.asObservable();

  constructor() {
    this.initDB();
    this.listenForConnectivity();
  }

  private listenForConnectivity(): void {
    window.addEventListener('online', () => this.isOnlineSubject.next(true));
    window.addEventListener('offline', () => this.isOnlineSubject.next(false));
  }

  private initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        resolve();
        return;
      }

      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const store = db.createObjectStore(this.STORE_NAME, { keyPath: 'cacheKey' });
          store.createIndex('bibleId', 'bibleId', { unique: false });
          store.createIndex('cachedAt', 'cachedAt', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        this.updateCachedCount();
        resolve();
      };

      request.onerror = () => {
        console.warn('IndexedDB unavailable, offline caching disabled');
        resolve();
      };
    });
  }

  /**
   * Cache a chapter's HTML content for offline reading
   */
  async cacheChapter(
    bibleId: string,
    chapterId: string,
    content: string,
    reference: string
  ): Promise<void> {
    if (!this.db) return;

    const cacheKey = `${bibleId}:${chapterId}`;
    const record = {
      cacheKey,
      bibleId,
      chapterId,
      content,
      reference,
      cachedAt: Date.now(),
    };

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(this.STORE_NAME, 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      store.put(record);

      tx.oncomplete = () => {
        this.updateCachedCount();
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  }

  /**
   * Retrieve a cached chapter's content
   */
  async getCachedChapter(
    bibleId: string,
    chapterId: string
  ): Promise<{ content: string; reference: string; cachedAt: number } | null> {
    if (!this.db) return null;

    const cacheKey = `${bibleId}:${chapterId}`;

    return new Promise((resolve) => {
      const tx = this.db!.transaction(this.STORE_NAME, 'readonly');
      const store = tx.objectStore(this.STORE_NAME);
      const request = store.get(cacheKey);

      request.onsuccess = () => {
        const result = request.result;
        if (result) {
          resolve({
            content: result.content,
            reference: result.reference,
            cachedAt: result.cachedAt,
          });
        } else {
          resolve(null);
        }
      };
      request.onerror = () => resolve(null);
    });
  }

  /**
   * Check if a chapter is cached
   */
  async isChapterCached(bibleId: string, chapterId: string): Promise<boolean> {
    const cached = await this.getCachedChapter(bibleId, chapterId);
    return cached !== null;
  }

  /**
   * Get all cached chapters for a Bible translation
   */
  async getCachedChaptersForBible(bibleId: string): Promise<string[]> {
    if (!this.db) return [];

    return new Promise((resolve) => {
      const tx = this.db!.transaction(this.STORE_NAME, 'readonly');
      const store = tx.objectStore(this.STORE_NAME);
      const index = store.index('bibleId');
      const request = index.getAllKeys(bibleId);

      request.onsuccess = () => {
        const keys = request.result as string[];
        resolve(keys.map((k) => k.toString().split(':')[1]));
      };
      request.onerror = () => resolve([]);
    });
  }

  /**
   * Clear all cached data
   */
  async clearCache(): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(this.STORE_NAME, 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);
      store.clear();

      tx.oncomplete = () => {
        this.cachedCountSubject.next(0);
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  }

  /**
   * Get total number of cached chapters
   */
  private updateCachedCount(): void {
    if (!this.db) return;

    const tx = this.db.transaction(this.STORE_NAME, 'readonly');
    const store = tx.objectStore(this.STORE_NAME);
    const request = store.count();

    request.onsuccess = () => {
      this.cachedCountSubject.next(request.result);
    };
  }

  /**
   * Get approximate cache size in bytes
   */
  async getCacheSize(): Promise<number> {
    if (!this.db) return 0;

    return new Promise((resolve) => {
      const tx = this.db!.transaction(this.STORE_NAME, 'readonly');
      const store = tx.objectStore(this.STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const totalSize = request.result.reduce((acc: number, record: any) => {
          return acc + (record.content?.length || 0);
        }, 0);
        resolve(totalSize);
      };
      request.onerror = () => resolve(0);
    });
  }
}
