import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, of } from 'rxjs';
import { switchMap, catchError, tap, map } from 'rxjs/operators';

import { BibleApiService } from '../../../../core/services/bible-api.service';
import { BibleStateService } from '../../../../core/services/bible-state.service';
import { Bible, Book, Chapter } from '../../../../models';

/**
 * Recommended free/public domain Bible translations available on API.Bible
 * These are prioritized in the dropdown for easy access
 *
 * All these translations are either:
 * - Public domain (copyright expired)
 * - Released under open/free licenses
 * - Made freely available by their publishers
 */
const RECOMMENDED_BIBLE_IDS = new Set([
  // Public Domain Classics
  'de4e12af7f28f599-02', // King James Version (KJV)
  '685d1470fe4d5c3b-01', // American Standard Version (ASV)
  '9879dbb7cfe39e4d-04', // World English Bible (WEB)
  '40072c4a5aba4022-01', // Douay-Rheims American Edition
  // Free Modern Translations
  '06125adad2d5898a-01', // Berean Standard Bible (BSB)
  'bba9f40183526463-01', // Literal Standard Version (LSV)
  '55212e3cf5d04d49-01', // Free Bible Version (FBV)
  '65eec8e0b60e656b-01', // Text-Critical English NT
  // Historical Translations (Public Domain)
  '179568874c45066f-01', // Bishops' Bible
  'bf8f1c7f3f9045a5-01', // Geneva Bible
  '7142879509583d59-04', // Tyndale Bible
  'c315fa9f71d4af3a-01', // Clementine Vulgate (Latin)
]);

/**
 * Selection Panel Component
 * Manages the cascading dropdowns for Bible/Book/Chapter selection
 *
 * Flow: Bible → Books → Chapters → Verses
 * - Selecting Bible loads Books
 * - Selecting Book loads Chapters
 * - Selecting Chapter triggers verse load in parent component
 */
@Component({
  selector: 'app-selection-panel',
  imports: [CommonModule],
  templateUrl: './selection-panel.html',
  styleUrl: './selection-panel.css',
  standalone: true
})
export class SelectionPanel implements OnInit {

  // Observable streams for dropdowns
  bibles$: Observable<Bible[]> = of([]);
  books$: Observable<Book[]> = of([]);
  chapters$: Observable<Chapter[]> = of([]);

  // Current selections (for template bindings)
  selectedBibleId: string | null = null;
  selectedBookId: string | null = null;
  selectedChapterId: string | null = null;

  // Toggle to show all bibles or just recommended free ones
  showAllBibles: boolean = false;

  constructor(
    private apiService: BibleApiService,
    private stateService: BibleStateService
  ) {}

  ngOnInit(): void {
    // Load Bibles on component init
    this.loadBibles();

    // Subscribe to state changes for reactive updates
    this.stateService.selectedBibleId$.subscribe(bibleId => {
      this.selectedBibleId = bibleId;
      if (bibleId) {
        this.loadBooks(bibleId);
      } else {
        this.books$ = of([]);
      }
    });

    this.stateService.selectedBookId$.subscribe(bookId => {
      this.selectedBookId = bookId;
      if (bookId && this.selectedBibleId) {
        this.loadChapters(this.selectedBibleId, bookId);
      } else {
        this.chapters$ = of([]);
      }
    });

    this.stateService.selectedChapterId$.subscribe(chapterId => {
      this.selectedChapterId = chapterId;
    });
  }

  /**
   * Load available Bible translations
   * Prioritizes free/public domain translations
   */
  loadBibles(): void {
    this.bibles$ = this.apiService.getBibles('eng').pipe(
      map(response => {
        // Remove duplicates based on Bible name
        const seen = new Map<string, Bible>();
        response.data.forEach(bible => {
          const normalizedName = bible.name.trim().toLowerCase();
          if (!seen.has(normalizedName)) {
            seen.set(normalizedName, bible);
          }
        });
        const allBibles = Array.from(seen.values());

        // Sort: recommended free bibles first, then others alphabetically
        return allBibles.sort((a, b) => {
          const aIsRecommended = RECOMMENDED_BIBLE_IDS.has(a.id);
          const bIsRecommended = RECOMMENDED_BIBLE_IDS.has(b.id);

          if (aIsRecommended && !bIsRecommended) return -1;
          if (!aIsRecommended && bIsRecommended) return 1;
          return a.name.localeCompare(b.name);
        });
      }),
      catchError(error => {
        console.error('Failed to load Bibles:', error);
        this.stateService.setError('Failed to load Bible translations. Please try again.');
        return of([]);
      })
    );
  }

  /**
   * Toggle between showing all bibles or just recommended free ones
   */
  toggleShowAllBibles(): void {
    this.showAllBibles = !this.showAllBibles;
  }

  /**
   * Check if a bible is in the recommended free list
   */
  isRecommendedBible(bibleId: string): boolean {
    return RECOMMENDED_BIBLE_IDS.has(bibleId);
  }

  /**
   * Load books for selected Bible
   */
  loadBooks(bibleId: string): void {
    this.stateService.setLoading(true);
    this.books$ = this.apiService.getBooks(bibleId).pipe(
      switchMap(response => of(response.data)),
      tap(() => this.stateService.setLoading(false)),
      catchError(error => {
        console.error('Failed to load Books:', error);
        this.stateService.setError('Failed to load books. Please try again.');
        this.stateService.setLoading(false);
        return of([]);
      })
    );
  }

  /**
   * Load chapters for selected book
   */
  loadChapters(bibleId: string, bookId: string): void {
    this.stateService.setLoading(true);
    this.chapters$ = this.apiService.getChapters(bibleId, bookId).pipe(
      switchMap(response => of(response.data)),
      tap(() => this.stateService.setLoading(false)),
      catchError(error => {
        console.error('Failed to load Chapters:', error);
        this.stateService.setError('Failed to load chapters. Please try again.');
        this.stateService.setLoading(false);
        return of([]);
      })
    );
  }

  /**
   * Handle Bible selection change
   */
  onBibleChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const bibleId = selectElement.value;

    if (bibleId) {
      this.stateService.setSelectedBibleId(bibleId);
    } else {
      this.stateService.setSelectedBibleId(null);
    }
  }

  /**
   * Handle Book selection change
   */
  onBookChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const bookId = selectElement.value;

    if (bookId) {
      this.stateService.setSelectedBookId(bookId);
    } else {
      this.stateService.setSelectedBookId(null);
    }
  }

  /**
   * Handle Chapter selection change
   */
  onChapterChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const chapterId = selectElement.value;

    if (chapterId) {
      this.stateService.setSelectedChapterId(chapterId);
      // Verse loading will be handled by parent BibleReaderComponent
    } else {
      this.stateService.setSelectedChapterId(null);
    }
  }

  /**
   * TrackBy function for Bible list - improves ngFor performance
   */
  trackByBibleId(index: number, bible: Bible): string {
    return bible.id;
  }

  /**
   * TrackBy function for Book list - improves ngFor performance
   */
  trackByBookId(index: number, book: Book): string {
    return book.id;
  }

  /**
   * TrackBy function for Chapter list - improves ngFor performance
   */
  trackByChapterId(index: number, chapter: Chapter): string {
    return chapter.id;
  }
}
