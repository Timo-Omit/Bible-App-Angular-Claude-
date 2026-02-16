import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import {
  Bookmark,
  BookmarkCollection,
  DEFAULT_COLLECTIONS,
  Highlight,
  HighlightColor,
  Note,
  ReadingHistoryEntry,
  ReadingProgress,
  VerseOfTheDay,
  UserPreferences,
  UserReadingPlan,
  SearchHistoryEntry,
  VOTD_VERSES,
} from '../../models';

/**
 * User Data Service
 * Manages persistent user data: bookmarks, highlights, notes, reading history
 * Uses localStorage for persistence
 */
@Injectable({
  providedIn: 'root',
})
export class UserDataService {
  private readonly STORAGE_KEYS = {
    BOOKMARKS: 'bible_app_bookmarks',
    COLLECTIONS: 'bible_app_collections',
    HIGHLIGHTS: 'bible_app_highlights',
    NOTES: 'bible_app_notes',
    HISTORY: 'bible_app_history',
    VOTD: 'bible_app_votd',
    PREFERENCES: 'bible_app_preferences',
    READING_PLANS: 'bible_app_reading_plans',
    SEARCH_HISTORY: 'bible_app_search_history',
    READING_PROGRESS: 'bible_app_reading_progress',
  };

  private readonly MAX_HISTORY_ENTRIES = 50;

  // BehaviorSubjects for reactive updates
  private bookmarksSubject = new BehaviorSubject<Bookmark[]>([]);
  private collectionsSubject = new BehaviorSubject<BookmarkCollection[]>([]);
  private highlightsSubject = new BehaviorSubject<Highlight[]>([]);
  private notesSubject = new BehaviorSubject<Note[]>([]);
  private historySubject = new BehaviorSubject<ReadingHistoryEntry[]>([]);
  private votdSubject = new BehaviorSubject<VerseOfTheDay | null>(null);
  private preferencesSubject = new BehaviorSubject<UserPreferences>(this.getDefaultPreferences());
  private readingPlansSubject = new BehaviorSubject<UserReadingPlan[]>([]);
  private searchHistorySubject = new BehaviorSubject<SearchHistoryEntry[]>([]);

  // Public observables
  bookmarks$ = this.bookmarksSubject.asObservable();
  collections$ = this.collectionsSubject.asObservable();
  highlights$ = this.highlightsSubject.asObservable();
  notes$ = this.notesSubject.asObservable();
  history$ = this.historySubject.asObservable();
  votd$ = this.votdSubject.asObservable();
  preferences$ = this.preferencesSubject.asObservable();
  readingPlans$ = this.readingPlansSubject.asObservable();
  searchHistory$ = this.searchHistorySubject.asObservable();

  constructor() {
    this.loadAllData();
  }

  private getDefaultPreferences(): UserPreferences {
    return {
      fontSize: 100,
      fontFamily: 'serif',
      lineSpacing: 'normal',
      showVerseNumbers: true,
      continuousScrolling: false,
      autoPlayAudio: false,
      readingMode: 'normal',
      highContrastMode: false,
      reduceMotion: false,
      notificationsEnabled: false,
    };
  }

  private initializeDefaultCollections(): BookmarkCollection[] {
    return DEFAULT_COLLECTIONS.map((c, i) => ({
      ...c,
      id: `default-${i}`,
      createdAt: Date.now(),
    }));
  }

  private loadAllData(): void {
    this.bookmarksSubject.next(this.loadFromStorage<Bookmark[]>(this.STORAGE_KEYS.BOOKMARKS, []));

    // Load collections, initialize defaults if empty
    let collections = this.loadFromStorage<BookmarkCollection[]>(this.STORAGE_KEYS.COLLECTIONS, []);
    if (collections.length === 0) {
      collections = this.initializeDefaultCollections();
      this.saveToStorage(this.STORAGE_KEYS.COLLECTIONS, collections);
    }
    this.collectionsSubject.next(collections);

    this.highlightsSubject.next(this.loadFromStorage<Highlight[]>(this.STORAGE_KEYS.HIGHLIGHTS, []));
    this.notesSubject.next(this.loadFromStorage<Note[]>(this.STORAGE_KEYS.NOTES, []));
    this.historySubject.next(this.loadFromStorage<ReadingHistoryEntry[]>(this.STORAGE_KEYS.HISTORY, []));
    this.preferencesSubject.next(
      this.loadFromStorage<UserPreferences>(this.STORAGE_KEYS.PREFERENCES, this.getDefaultPreferences())
    );
    this.readingPlansSubject.next(this.loadFromStorage<UserReadingPlan[]>(this.STORAGE_KEYS.READING_PLANS, []));
    this.searchHistorySubject.next(this.loadFromStorage<SearchHistoryEntry[]>(this.STORAGE_KEYS.SEARCH_HISTORY, []));
  }

  private loadFromStorage<T>(key: string, defaultValue: T): T {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private saveToStorage(key: string, data: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Failed to save to localStorage: ${key}`, error);
    }
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // ============ BOOKMARKS ============

  addBookmark(bookmark: Omit<Bookmark, 'id' | 'createdAt'>): Bookmark {
    const newBookmark: Bookmark = {
      ...bookmark,
      id: this.generateId(),
      createdAt: Date.now(),
    };
    const bookmarks = [...this.bookmarksSubject.value, newBookmark];
    this.bookmarksSubject.next(bookmarks);
    this.saveToStorage(this.STORAGE_KEYS.BOOKMARKS, bookmarks);
    return newBookmark;
  }

  removeBookmark(id: string): void {
    const bookmarks = this.bookmarksSubject.value.filter((b) => b.id !== id);
    this.bookmarksSubject.next(bookmarks);
    this.saveToStorage(this.STORAGE_KEYS.BOOKMARKS, bookmarks);
  }

  isBookmarked(chapterId: string, verseId?: string): boolean {
    return this.bookmarksSubject.value.some(
      (b) => b.chapterId === chapterId && (verseId ? b.verseId === verseId : true)
    );
  }

  getBookmarkByVerse(chapterId: string, verseId?: string): Bookmark | undefined {
    return this.bookmarksSubject.value.find(
      (b) => b.chapterId === chapterId && (verseId ? b.verseId === verseId : !b.verseId)
    );
  }

  getBookmarks(): Bookmark[] {
    return this.bookmarksSubject.value;
  }

  getBookmarksByCollection(collectionId: string): Bookmark[] {
    return this.bookmarksSubject.value.filter((b) => b.collectionId === collectionId);
  }

  moveBookmarkToCollection(bookmarkId: string, collectionId: string | undefined): void {
    const bookmarks = this.bookmarksSubject.value.map((b) =>
      b.id === bookmarkId ? { ...b, collectionId } : b
    );
    this.bookmarksSubject.next(bookmarks);
    this.saveToStorage(this.STORAGE_KEYS.BOOKMARKS, bookmarks);
  }

  // ============ COLLECTIONS ============

  addCollection(collection: Omit<BookmarkCollection, 'id' | 'createdAt'>): BookmarkCollection {
    const newCollection: BookmarkCollection = {
      ...collection,
      id: this.generateId(),
      createdAt: Date.now(),
    };
    const collections = [...this.collectionsSubject.value, newCollection];
    this.collectionsSubject.next(collections);
    this.saveToStorage(this.STORAGE_KEYS.COLLECTIONS, collections);
    return newCollection;
  }

  updateCollection(id: string, updates: Partial<Omit<BookmarkCollection, 'id' | 'createdAt'>>): void {
    const collections = this.collectionsSubject.value.map((c) =>
      c.id === id ? { ...c, ...updates } : c
    );
    this.collectionsSubject.next(collections);
    this.saveToStorage(this.STORAGE_KEYS.COLLECTIONS, collections);
  }

  removeCollection(id: string): void {
    // Move bookmarks from this collection to uncategorized
    const bookmarks = this.bookmarksSubject.value.map((b) =>
      b.collectionId === id ? { ...b, collectionId: undefined } : b
    );
    this.bookmarksSubject.next(bookmarks);
    this.saveToStorage(this.STORAGE_KEYS.BOOKMARKS, bookmarks);

    // Remove the collection
    const collections = this.collectionsSubject.value.filter((c) => c.id !== id);
    this.collectionsSubject.next(collections);
    this.saveToStorage(this.STORAGE_KEYS.COLLECTIONS, collections);
  }

  getCollections(): BookmarkCollection[] {
    return this.collectionsSubject.value;
  }

  // ============ HIGHLIGHTS ============

  addHighlight(highlight: Omit<Highlight, 'id' | 'createdAt'>): Highlight {
    // Remove existing highlight for this verse if any
    const filtered = this.highlightsSubject.value.filter((h) => h.verseId !== highlight.verseId);
    const newHighlight: Highlight = {
      ...highlight,
      id: this.generateId(),
      createdAt: Date.now(),
    };
    const highlights = [...filtered, newHighlight];
    this.highlightsSubject.next(highlights);
    this.saveToStorage(this.STORAGE_KEYS.HIGHLIGHTS, highlights);
    return newHighlight;
  }

  removeHighlight(verseId: string): void {
    const highlights = this.highlightsSubject.value.filter((h) => h.verseId !== verseId);
    this.highlightsSubject.next(highlights);
    this.saveToStorage(this.STORAGE_KEYS.HIGHLIGHTS, highlights);
  }

  getHighlight(verseId: string): Highlight | undefined {
    return this.highlightsSubject.value.find((h) => h.verseId === verseId);
  }

  getHighlightsForChapter(chapterId: string): Highlight[] {
    return this.highlightsSubject.value.filter((h) => h.chapterId === chapterId);
  }

  updateHighlightColor(verseId: string, color: HighlightColor): void {
    const highlights = this.highlightsSubject.value.map((h) =>
      h.verseId === verseId ? { ...h, color } : h
    );
    this.highlightsSubject.next(highlights);
    this.saveToStorage(this.STORAGE_KEYS.HIGHLIGHTS, highlights);
  }

  // ============ NOTES ============

  addNote(note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note {
    const now = Date.now();
    const newNote: Note = {
      ...note,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now,
    };
    const notes = [...this.notesSubject.value, newNote];
    this.notesSubject.next(notes);
    this.saveToStorage(this.STORAGE_KEYS.NOTES, notes);
    return newNote;
  }

  updateNote(id: string, content: string): void {
    const notes = this.notesSubject.value.map((n) =>
      n.id === id ? { ...n, content, updatedAt: Date.now() } : n
    );
    this.notesSubject.next(notes);
    this.saveToStorage(this.STORAGE_KEYS.NOTES, notes);
  }

  removeNote(id: string): void {
    const notes = this.notesSubject.value.filter((n) => n.id !== id);
    this.notesSubject.next(notes);
    this.saveToStorage(this.STORAGE_KEYS.NOTES, notes);
  }

  getNotesForChapter(chapterId: string): Note[] {
    return this.notesSubject.value.filter((n) => n.chapterId === chapterId);
  }

  getNotesForVerse(verseId: string): Note[] {
    return this.notesSubject.value.filter((n) => n.verseId === verseId);
  }

  getNotes(): Note[] {
    return this.notesSubject.value;
  }

  // ============ READING HISTORY ============

  addHistoryEntry(entry: Omit<ReadingHistoryEntry, 'id' | 'timestamp'>): void {
    // Remove duplicate if exists
    let history = this.historySubject.value.filter(
      (h) => !(h.bibleId === entry.bibleId && h.chapterId === entry.chapterId)
    );

    const newEntry: ReadingHistoryEntry = {
      ...entry,
      id: this.generateId(),
      timestamp: Date.now(),
    };

    // Add to beginning
    history = [newEntry, ...history];

    // Limit history size
    if (history.length > this.MAX_HISTORY_ENTRIES) {
      history = history.slice(0, this.MAX_HISTORY_ENTRIES);
    }

    this.historySubject.next(history);
    this.saveToStorage(this.STORAGE_KEYS.HISTORY, history);
  }

  clearHistory(): void {
    this.historySubject.next([]);
    this.saveToStorage(this.STORAGE_KEYS.HISTORY, []);
  }

  getHistory(): ReadingHistoryEntry[] {
    return this.historySubject.value;
  }

  getRecentHistory(limit: number = 10): ReadingHistoryEntry[] {
    return this.historySubject.value.slice(0, limit);
  }

  // ============ VERSE OF THE DAY ============

  getVerseOfTheDay(): { ref: string; text: string } {
    // Use date as seed for consistent daily verse
    const today = new Date().toISOString().split('T')[0];
    const dayOfYear = this.getDayOfYear(new Date());
    const index = dayOfYear % VOTD_VERSES.length;
    return VOTD_VERSES[index];
  }

  private getDayOfYear(date: Date): number {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  }

  setVerseOfTheDayContent(votd: VerseOfTheDay): void {
    this.votdSubject.next(votd);
    this.saveToStorage(this.STORAGE_KEYS.VOTD, votd);
  }

  getCachedVotd(): VerseOfTheDay | null {
    const cached = this.loadFromStorage<VerseOfTheDay | null>(this.STORAGE_KEYS.VOTD, null);
    const today = new Date().toISOString().split('T')[0];
    if (cached && cached.date === today) {
      this.votdSubject.next(cached);
      return cached;
    }
    return null;
  }

  // ============ USER PREFERENCES ============

  updatePreferences(partial: Partial<UserPreferences>): void {
    const preferences = { ...this.preferencesSubject.value, ...partial };
    this.preferencesSubject.next(preferences);
    this.saveToStorage(this.STORAGE_KEYS.PREFERENCES, preferences);
  }

  getPreferences(): UserPreferences {
    return this.preferencesSubject.value;
  }

  resetPreferences(): void {
    const defaults = this.getDefaultPreferences();
    this.preferencesSubject.next(defaults);
    this.saveToStorage(this.STORAGE_KEYS.PREFERENCES, defaults);
  }

  // ============ READING PLANS ============

  startReadingPlan(plan: Omit<UserReadingPlan, 'id'>): UserReadingPlan {
    const newPlan: UserReadingPlan = {
      ...plan,
      id: this.generateId(),
    };
    const plans = [...this.readingPlansSubject.value, newPlan];
    this.readingPlansSubject.next(plans);
    this.saveToStorage(this.STORAGE_KEYS.READING_PLANS, plans);
    return newPlan;
  }

  completeReadingDay(planId: string, day: number): void {
    const plans = this.readingPlansSubject.value.map((p) => {
      if (p.id === planId) {
        const completedDays = p.completedDays.includes(day)
          ? p.completedDays
          : [...p.completedDays, day];
        return {
          ...p,
          completedDays,
          currentDay: Math.max(p.currentDay, day + 1),
        };
      }
      return p;
    });
    this.readingPlansSubject.next(plans);
    this.saveToStorage(this.STORAGE_KEYS.READING_PLANS, plans);
  }

  removeReadingPlan(id: string): void {
    const plans = this.readingPlansSubject.value.filter((p) => p.id !== id);
    this.readingPlansSubject.next(plans);
    this.saveToStorage(this.STORAGE_KEYS.READING_PLANS, plans);
  }

  getActiveReadingPlans(): UserReadingPlan[] {
    return this.readingPlansSubject.value;
  }

  // ============ READING PROGRESS ============

  private readingProgressSubject = new BehaviorSubject<ReadingProgress[]>([]);
  readingProgress$ = this.readingProgressSubject.asObservable();

  markChapterAsRead(bibleId: string, chapterId: string, totalChapters: number = 1189): void {
    let progressList = this.loadFromStorage<ReadingProgress[]>(this.STORAGE_KEYS.READING_PROGRESS, []);
    let progress = progressList.find(p => p.bibleId === bibleId);

    if (!progress) {
      progress = {
        bibleId,
        chaptersRead: [],
        totalChapters,
        lastUpdated: Date.now()
      };
      progressList.push(progress);
    }

    if (!progress.chaptersRead.includes(chapterId)) {
      progress.chaptersRead.push(chapterId);
      progress.lastUpdated = Date.now();
    }

    this.readingProgressSubject.next(progressList);
    this.saveToStorage(this.STORAGE_KEYS.READING_PROGRESS, progressList);
  }

  getReadingProgress(bibleId: string): ReadingProgress | null {
    const progressList = this.loadFromStorage<ReadingProgress[]>(this.STORAGE_KEYS.READING_PROGRESS, []);
    return progressList.find(p => p.bibleId === bibleId) || null;
  }

  getOverallReadingPercentage(bibleId: string): number {
    const progress = this.getReadingProgress(bibleId);
    if (!progress || progress.totalChapters === 0) return 0;
    return Math.round((progress.chaptersRead.length / progress.totalChapters) * 100);
  }

  // ============ NOTIFICATIONS ============

  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  async showDailyVerseNotification(): Promise<void> {
    const prefs = this.getPreferences();
    if (!prefs.notificationsEnabled) return;

    const hasPermission = await this.requestNotificationPermission();
    if (!hasPermission) return;

    const votd = this.getVerseOfTheDay();
    new Notification('Daily Verse - The Sacred Scrolls', {
      body: `${votd.text}\nTap to read more...`,
      icon: '/favicon.ico',
      tag: 'daily-verse',
      requireInteraction: false
    });
  }

  // ============ SEARCH HISTORY ============

  addSearchHistory(query: string, resultsCount: number): void {
    // Remove duplicate if exists
    let history = this.searchHistorySubject.value.filter(
      (h) => h.query.toLowerCase() !== query.toLowerCase()
    );

    const newEntry: SearchHistoryEntry = {
      query,
      resultsCount,
      timestamp: Date.now(),
    };

    // Add to beginning, limit to 20
    history = [newEntry, ...history].slice(0, 20);
    this.searchHistorySubject.next(history);
    this.saveToStorage(this.STORAGE_KEYS.SEARCH_HISTORY, history);
  }

  clearSearchHistory(): void {
    this.searchHistorySubject.next([]);
    this.saveToStorage(this.STORAGE_KEYS.SEARCH_HISTORY, []);
  }

  getSearchHistory(): SearchHistoryEntry[] {
    return this.searchHistorySubject.value;
  }

  // ============ DATA EXPORT/IMPORT ============

  exportAllData(): string {
    const data = {
      bookmarks: this.bookmarksSubject.value,
      collections: this.collectionsSubject.value,
      highlights: this.highlightsSubject.value,
      notes: this.notesSubject.value,
      history: this.historySubject.value,
      preferences: this.preferencesSubject.value,
      readingPlans: this.readingPlansSubject.value,
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(data, null, 2);
  }

  importData(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data.bookmarks) {
        this.bookmarksSubject.next(data.bookmarks);
        this.saveToStorage(this.STORAGE_KEYS.BOOKMARKS, data.bookmarks);
      }
      if (data.collections) {
        this.collectionsSubject.next(data.collections);
        this.saveToStorage(this.STORAGE_KEYS.COLLECTIONS, data.collections);
      }
      if (data.highlights) {
        this.highlightsSubject.next(data.highlights);
        this.saveToStorage(this.STORAGE_KEYS.HIGHLIGHTS, data.highlights);
      }
      if (data.notes) {
        this.notesSubject.next(data.notes);
        this.saveToStorage(this.STORAGE_KEYS.NOTES, data.notes);
      }
      if (data.preferences) {
        this.preferencesSubject.next(data.preferences);
        this.saveToStorage(this.STORAGE_KEYS.PREFERENCES, data.preferences);
      }
      if (data.readingPlans) {
        this.readingPlansSubject.next(data.readingPlans);
        this.saveToStorage(this.STORAGE_KEYS.READING_PLANS, data.readingPlans);
      }
      return true;
    } catch {
      return false;
    }
  }
}
