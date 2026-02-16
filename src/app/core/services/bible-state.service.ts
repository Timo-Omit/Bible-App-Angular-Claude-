import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Bible State Management Service
 * Centralized state using BehaviorSubjects for reactive state management
 *
 * This service manages:
 * - Selected Bible/Book/Chapter IDs
 * - Current verse content and highlighted verse
 * - Loading states and error messages
 *
 * Uses BehaviorSubject pattern (lightweight alternative to NgRx)
 */
@Injectable({
  providedIn: 'root'
})
export class BibleStateService {

  // Private BehaviorSubjects (internal state)
  private _selectedBibleId = new BehaviorSubject<string | null>(null);
  private _selectedBookId = new BehaviorSubject<string | null>(null);
  private _selectedChapterId = new BehaviorSubject<string | null>(null);
  private _currentVerseContent = new BehaviorSubject<string | null>(null);
  private _highlightedVerseId = new BehaviorSubject<string | null>(null);
  private _isLoading = new BehaviorSubject<boolean>(false);
  private _error = new BehaviorSubject<string | null>(null);

  // Public Observable streams (read-only access)
  selectedBibleId$: Observable<string | null> = this._selectedBibleId.asObservable();
  selectedBookId$: Observable<string | null> = this._selectedBookId.asObservable();
  selectedChapterId$: Observable<string | null> = this._selectedChapterId.asObservable();
  currentVerseContent$: Observable<string | null> = this._currentVerseContent.asObservable();
  highlightedVerseId$: Observable<string | null> = this._highlightedVerseId.asObservable();
  isLoading$: Observable<boolean> = this._isLoading.asObservable();
  error$: Observable<string | null> = this._error.asObservable();

  constructor() {}

  // ==================== SETTERS ====================

  /**
   * Set selected Bible ID
   * Triggers cascade: Resets books, chapters, and verses
   */
  setSelectedBibleId(bibleId: string | null): void {
    this._selectedBibleId.next(bibleId);
    this.resetBooks();
  }

  /**
   * Set selected Book ID
   * Triggers cascade: Resets chapters and verses
   */
  setSelectedBookId(bookId: string | null): void {
    this._selectedBookId.next(bookId);
    this.resetChapters();
  }

  /**
   * Set selected Chapter ID
   * Triggers cascade: Resets verses
   */
  setSelectedChapterId(chapterId: string | null): void {
    this._selectedChapterId.next(chapterId);
    this.resetVerses();
  }

  /**
   * Set current verse content (HTML from API)
   */
  setCurrentVerseContent(content: string | null): void {
    this._currentVerseContent.next(content);
  }

  /**
   * Set highlighted verse ID (for search navigation)
   */
  setHighlightedVerseId(verseId: string | null): void {
    this._highlightedVerseId.next(verseId);
  }

  /**
   * Set loading state
   */
  setLoading(isLoading: boolean): void {
    this._isLoading.next(isLoading);
  }

  /**
   * Set error message
   */
  setError(error: string | null): void {
    this._error.next(error);
  }

  // ==================== GETTERS ====================

  /**
   * Get current Bible ID (synchronous)
   */
  getCurrentBibleId(): string | null {
    return this._selectedBibleId.value;
  }

  /**
   * Get current Book ID (synchronous)
   */
  getCurrentBookId(): string | null {
    return this._selectedBookId.value;
  }

  /**
   * Get current Chapter ID (synchronous)
   */
  getCurrentChapterId(): string | null {
    return this._selectedChapterId.value;
  }

  /**
   * Get current verse content (synchronous)
   */
  getCurrentVerseContent(): string | null {
    return this._currentVerseContent.value;
  }

  /**
   * Get highlighted verse ID (synchronous)
   */
  getHighlightedVerseId(): string | null {
    return this._highlightedVerseId.value;
  }

  // ==================== CASCADE RESET LOGIC ====================

  /**
   * Reset books and all dependent states
   * Called when Bible selection changes
   */
  resetBooks(): void {
    this._selectedBookId.next(null);
    this.resetChapters();
  }

  /**
   * Reset chapters and all dependent states
   * Called when Book selection changes
   */
  resetChapters(): void {
    this._selectedChapterId.next(null);
    this.resetVerses();
  }

  /**
   * Reset verse content and highlighted verse
   * Called when Chapter selection changes
   */
  resetVerses(): void {
    this._currentVerseContent.next(null);
    this._highlightedVerseId.next(null);
  }

  /**
   * Reset all state (for app reset or logout)
   */
  resetAll(): void {
    this._selectedBibleId.next(null);
    this._selectedBookId.next(null);
    this._selectedChapterId.next(null);
    this._currentVerseContent.next(null);
    this._highlightedVerseId.next(null);
    this._isLoading.next(false);
    this._error.next(null);
  }

  /**
   * Clear error message
   */
  clearError(): void {
    this._error.next(null);
  }
}
