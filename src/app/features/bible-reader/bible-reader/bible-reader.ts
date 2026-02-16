import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { BibleStateService } from '../../../core/services/bible-state.service';
import { BibleApiService } from '../../../core/services/bible-api.service';
import { SearchService } from '../../../core/services/search.service';
import { UserDataService } from '../../../core/services/user-data.service';
import { SearchQuery, SearchResult, UserPreferences } from '../../../models';

// Import child components
import { SelectionPanel } from '../components/selection-panel/selection-panel';
import { VerseDisplay } from '../components/verse-display/verse-display';
import { SearchBar } from '../components/search-bar/search-bar';
import { SearchModal } from '../components/search-modal/search-modal';
import { AudioPlayer } from '../components/audio-player/audio-player';
import { Settings } from '../components/settings/settings';
import { VerseOfTheDayComponent } from '../components/verse-of-the-day/verse-of-the-day';
import { ReadingHistory } from '../components/reading-history/reading-history';
import { BookmarksPanel } from '../components/bookmarks-panel/bookmarks-panel';
import { KeyboardHelp } from '../components/keyboard-help/keyboard-help';
import { ReadingPlans } from '../components/reading-plans/reading-plans';
import { ShareCard } from '../components/share-card/share-card';
import { VerseComparison } from '../components/verse-comparison/verse-comparison';
import { ReadingProgressComponent } from '../components/reading-progress/reading-progress';
import { PwaInstallPrompt } from '../components/pwa-install-prompt/pwa-install-prompt';
import { OfflineIndicator } from '../components/offline-indicator/offline-indicator';
import { SwipeNavigation } from '../components/swipe-navigation/swipe-navigation';
import { CrossReferencesPanel } from '../components/cross-references-panel/cross-references-panel';
import { MobileBottomNav } from '../components/mobile-bottom-nav/mobile-bottom-nav';
import { KeyboardShortcutsService } from '../../../core/services/keyboard-shortcuts.service';
import { OfflineCacheService } from '../../../core/services/offline-cache.service';

/**
 * Bible Reader Container Component
 * Main container that orchestrates all child components
 *
 * Features:
 * - Manages component composition
 * - Handles search flow
 * - Loads verse content when chapter selected
 * - Navigates to verses from search results
 * - Manages search modal visibility
 */
@Component({
  selector: 'app-bible-reader',
  imports: [
    CommonModule,
    SelectionPanel,
    VerseDisplay,
    SearchBar,
    SearchModal,
    AudioPlayer,
    Settings,
    VerseOfTheDayComponent,
    ReadingHistory,
    ReadingProgressComponent,
    PwaInstallPrompt,
    OfflineIndicator,
    SwipeNavigation,
    CrossReferencesPanel,
    MobileBottomNav,
    BookmarksPanel,
    KeyboardHelp,
    ReadingPlans,
    ShareCard,
    VerseComparison
  ],
  templateUrl: './bible-reader.html',
  styleUrl: './bible-reader.css',
  standalone: true
})
export class BibleReader implements OnInit, OnDestroy {
  @ViewChild(BookmarksPanel) bookmarksPanel!: BookmarksPanel;

  // Observables from state service
  verseContent$: Observable<string | null>;
  highlightedVerseId$: Observable<string | null>;
  selectedBibleId$: Observable<string | null>;
  selectedChapterId$: Observable<string | null>;
  isLoading$: Observable<boolean>;
  error$: Observable<string | null>;

  // Search state
  searchResults$: Observable<SearchResult[]>;
  searchLoading$: Observable<boolean>;
  searchModalVisible: boolean = false;
  searchResults: SearchResult[] = [];
  searchLoading: boolean = false;

  // Font size from preferences
  fontSize: number = 100;

  // Modal visibility states
  showKeyboardHelp: boolean = false;
  showReadingPlans: boolean = false;
  showShareCard: boolean = false;
  showVerseComparison: boolean = false;

  // Share card data
  shareCardVerseId: string = '';
  shareCardReference: string = '';
  shareCardText: string = '';

  // Verse comparison data
  comparisonVerseId: string = '';
  comparisonReference: string = '';

  // Fullscreen reading mode
  isFullscreenReading = false;

  // For cleanup
  private destroy$ = new Subject<void>();

  constructor(
    private stateService: BibleStateService,
    private apiService: BibleApiService,
    private searchService: SearchService,
    private userDataService: UserDataService,
    private keyboardService: KeyboardShortcutsService,
    private offlineCacheService: OfflineCacheService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    // Subscribe to state observables
    this.verseContent$ = this.stateService.currentVerseContent$;
    this.highlightedVerseId$ = this.stateService.highlightedVerseId$;
    this.selectedBibleId$ = this.stateService.selectedBibleId$;
    this.selectedChapterId$ = this.stateService.selectedChapterId$;
    this.isLoading$ = this.stateService.isLoading$;
    this.error$ = this.stateService.error$;

    // Subscribe to search observables
    this.searchResults$ = this.searchService.getResults$();
    this.searchLoading$ = this.searchService.getLoadingState$();

    // Subscribe to font size preferences
    this.userDataService.preferences$
      .pipe(takeUntil(this.destroy$))
      .subscribe(prefs => {
        this.fontSize = prefs.fontSize;
      });
  }

  ngOnInit(): void {
    // Subscribe to keyboard shortcuts
    this.keyboardService.action$
      .pipe(takeUntil(this.destroy$))
      .subscribe((action: string) => {
        this.handleShortcut(action);
      });

    // Subscribe to keyboard help visibility
    this.keyboardService.helpVisible$
      .pipe(takeUntil(this.destroy$))
      .subscribe((visible: boolean) => {
        this.showKeyboardHelp = visible;
      });

    // Subscribe to search results
    this.searchResults$
      .pipe(takeUntil(this.destroy$))
      .subscribe(results => {
        this.searchResults = results;
      });

    this.searchLoading$
      .pipe(takeUntil(this.destroy$))
      .subscribe(loading => {
        this.searchLoading = loading;
      });

    // Read query parameters and restore state
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        if (params['bible']) {
          this.stateService.setSelectedBibleId(params['bible']);
        }
        if (params['book']) {
          this.stateService.setSelectedBookId(params['book']);
        }
        if (params['chapter']) {
          this.stateService.setSelectedChapterId(params['chapter']);
        }
        if (params['verse']) {
          this.stateService.setHighlightedVerseId(params['verse']);
        }
      });

    // Subscribe to chapter changes and load verses
    this.stateService.selectedChapterId$
      .pipe(takeUntil(this.destroy$))
      .subscribe(chapterId => {
        if (chapterId) {
          this.loadChapterVerses(chapterId);
        }
      });

    // Update URL when state changes (debounced to avoid too many updates)
    this.stateService.selectedBibleId$
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(bibleId => this.updateQueryParams());

    this.stateService.selectedBookId$
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(bookId => this.updateQueryParams());

    this.stateService.selectedChapterId$
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(chapterId => this.updateQueryParams());

    this.stateService.highlightedVerseId$
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(verseId => this.updateQueryParams());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load verses for selected chapter
   */
  private loadChapterVerses(chapterId: string): void {
    const bibleId = this.stateService.getCurrentBibleId();

    if (!bibleId) {
      return;
    }

    this.stateService.setLoading(true);
    this.stateService.clearError();

    this.apiService.getChapterVerses(bibleId, chapterId, {
      contentType: 'html',
      includeNotes: false,
      includeTitles: true,
      includeChapterNumbers: false,
      includeVerseNumbers: true,
      includeVerseSpans: false
    }).subscribe({
      next: (response) => {
        const content = response.data.content;
        this.stateService.setCurrentVerseContent(content);
        this.stateService.setLoading(false);
        this.trackReadingHistory(chapterId);

        // Cache for offline reading
        const ref = response.data.reference || chapterId;
        this.offlineCacheService.cacheChapter(bibleId, chapterId, content, ref);
      },
      error: async (error) => {
        console.error('Failed to load verses:', error);

        // Try offline cache fallback
        const cached = await this.offlineCacheService.getCachedChapter(bibleId, chapterId);
        if (cached) {
          this.stateService.setCurrentVerseContent(cached.content);
          this.stateService.setLoading(false);
          return;
        }

        this.stateService.setError(error.message || 'Failed to load verses. Please try again.');
        this.stateService.setLoading(false);
      }
    });
  }

  /**
   * Handle search request from search bar
   */
  onSearchRequested(query: SearchQuery): void {
    const bibleId = this.stateService.getCurrentBibleId();

    if (!bibleId) {
      return;
    }

    this.searchService.search(bibleId, query).subscribe({
      next: (results) => {
        this.searchModalVisible = true;
      },
      error: (error) => {
        console.error('Search failed:', error);
      }
    });
  }

  /**
   * Handle verse selection from search results
   */
  onVerseSelectedFromSearch(chapterId: string): void {
    // Close search modal
    this.searchModalVisible = false;

    // Set highlighted verse
    this.stateService.setHighlightedVerseId(chapterId);

    // Load the chapter if not already loaded
    const currentChapterId = this.stateService.getCurrentChapterId();
    if (currentChapterId !== chapterId) {
      this.stateService.setSelectedChapterId(chapterId);
    }
  }

  /**
   * Handle search modal close
   */
  onSearchModalClosed(): void {
    this.searchModalVisible = false;
  }

  /**
   * Update URL query parameters based on current state
   */
  private updateQueryParams(): void {
    const queryParams: Record<string, string> = {};

    const bibleId = this.stateService.getCurrentBibleId();
    const bookId = this.stateService.getCurrentBookId();
    const chapterId = this.stateService.getCurrentChapterId();
    const verseId = this.stateService.getHighlightedVerseId();

    if (bibleId) queryParams['bible'] = bibleId;
    if (bookId) queryParams['book'] = bookId;
    if (chapterId) queryParams['chapter'] = chapterId;
    if (verseId) queryParams['verse'] = verseId;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  /**
   * Check if search is disabled (no Bible selected)
   */
  get isSearchDisabled(): boolean {
    return !this.stateService.getCurrentBibleId();
  }

  /**
   * Handle font size change from settings
   */
  onFontSizeChanged(size: number): void {
    this.fontSize = size;
  }

  /**
   * Open bookmarks panel
   */
  openBookmarksPanel(): void {
    if (this.bookmarksPanel) {
      this.bookmarksPanel.open();
    }
  }

  /**
   * Navigate to verse from Verse of the Day
   */
  onNavigateToVerse(data: { bibleId: string; chapterId: string; verseId?: string }): void {
    this.stateService.setSelectedBibleId(data.bibleId);
    // Extract bookId from chapterId (e.g., "GEN.1" -> "GEN")
    const bookId = data.chapterId.split('.')[0];
    this.stateService.setSelectedBookId(bookId);
    this.stateService.setSelectedChapterId(data.chapterId);
    if (data.verseId) {
      this.stateService.setHighlightedVerseId(data.verseId);
    }
  }

  /**
   * Navigate to chapter from reading history
   */
  onNavigateToChapter(data: { bibleId: string; bookId: string; chapterId: string }): void {
    this.stateService.setSelectedBibleId(data.bibleId);
    this.stateService.setSelectedBookId(data.bookId);
    this.stateService.setSelectedChapterId(data.chapterId);
  }

  /**
   * Track reading history when chapter is loaded
   */
  private trackReadingHistory(chapterId: string): void {
    const bibleId = this.stateService.getCurrentBibleId();
    const bookId = this.stateService.getCurrentBookId();

    if (bibleId && bookId) {
      // Get Bible and Book names (simplified - could be enhanced)
      const chapterParts = chapterId.split('.');
      this.userDataService.addHistoryEntry({
        bibleId,
        bibleName: 'Bible', // Could be enhanced to get actual name
        bookId,
        bookName: chapterParts[0],
        chapterId,
        chapterNumber: chapterParts[1] || '1',
        reference: `${chapterParts[0]} ${chapterParts[1] || '1'}`,
      });
    }
  }

  /**
   * Handle keyboard shortcut actions
   */
  private handleShortcut(action: string): void {
    switch (action) {
      case 'prevChapter':
        this.navigateToPreviousChapter();
        break;
      case 'nextChapter':
        this.navigateToNextChapter();
        break;
      case 'toggleBookmarks':
        this.openBookmarksPanel();
        break;
      case 'focusSearch':
        this.focusSearchInput();
        break;
      case 'showHelp':
        this.showKeyboardHelp = true;
        break;
      case 'closeModal':
        this.closeAllModals();
        break;
      case 'toggleTheme':
        this.toggleTheme();
        break;
      case 'goToStart':
        this.scrollToStart();
        break;
      case 'goToEnd':
        this.scrollToEnd();
        break;
      case 'increaseFontSize':
        this.adjustFontSize(10);
        break;
      case 'decreaseFontSize':
        this.adjustFontSize(-10);
        break;
      case 'resetFontSize':
        this.resetFontSize();
        break;
      case 'scrollUp':
        this.scrollVerseContent(-100);
        break;
      case 'scrollDown':
        this.scrollVerseContent(100);
        break;
      case 'toggleHighlight':
        this.toggleHighlightSelectedVerse();
        break;
    }
  }

  /**
   * Focus the search input
   */
  focusSearchInput(): void {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.focus();
    }
  }

  /**
   * Toggle between light and dark theme
   */
  private toggleTheme(): void {
    document.body.classList.toggle('dark-mode');
  }

  /**
   * Scroll to start of verse content
   */
  private scrollToStart(): void {
    const verseContent = document.querySelector('.verse-content');
    if (verseContent) {
      verseContent.scrollTop = 0;
    }
  }

  /**
   * Scroll to end of verse content
   */
  private scrollToEnd(): void {
    const verseContent = document.querySelector('.verse-content');
    if (verseContent) {
      verseContent.scrollTop = verseContent.scrollHeight;
    }
  }

  /**
   * Adjust font size by a delta
   */
  private adjustFontSize(delta: number): void {
    const newSize = Math.min(150, Math.max(70, this.fontSize + delta));
    if (newSize !== this.fontSize) {
      this.fontSize = newSize;
      this.userDataService.updatePreferences({ fontSize: newSize });
    }
  }

  /**
   * Reset font size to default
   */
  private resetFontSize(): void {
    this.fontSize = 100;
    this.userDataService.updatePreferences({ fontSize: 100 });
  }

  /**
   * Scroll verse content by delta
   */
  private scrollVerseContent(delta: number): void {
    const verseContent = document.querySelector('.verse-content');
    if (verseContent) {
      verseContent.scrollBy({ top: delta, behavior: 'smooth' });
    }
  }

  /**
   * Navigate to previous chapter
   */
  navigateToPreviousChapter(): void {
    const currentChapterId = this.stateService.getCurrentChapterId();
    if (!currentChapterId) return;

    const parts = currentChapterId.split('.');
    const bookId = parts[0];
    const chapterNum = parseInt(parts[1], 10);

    if (chapterNum > 1) {
      const newChapterId = `${bookId}.${chapterNum - 1}`;
      this.stateService.setSelectedChapterId(newChapterId);
    }
  }

  /**
   * Navigate to next chapter
   */
  navigateToNextChapter(): void {
    const currentChapterId = this.stateService.getCurrentChapterId();
    if (!currentChapterId) return;

    const parts = currentChapterId.split('.');
    const bookId = parts[0];
    const chapterNum = parseInt(parts[1], 10);

    // Simple increment - in a full implementation you'd check max chapters
    const newChapterId = `${bookId}.${chapterNum + 1}`;
    this.stateService.setSelectedChapterId(newChapterId);
  }

  /**
   * Close all open modals
   */
  closeAllModals(): void {
    this.showKeyboardHelp = false;
    this.showReadingPlans = false;
    this.showShareCard = false;
    this.showVerseComparison = false;
    this.searchModalVisible = false;
  }

  /**
   * Open keyboard help modal
   */
  openKeyboardHelp(): void {
    this.showKeyboardHelp = true;
  }

  /**
   * Close keyboard help modal
   */
  closeKeyboardHelp(): void {
    this.showKeyboardHelp = false;
  }

  /**
   * Open reading plans modal
   */
  openReadingPlans(): void {
    this.showReadingPlans = true;
  }

  /**
   * Close reading plans modal
   */
  closeReadingPlans(): void {
    this.showReadingPlans = false;
  }

  /**
   * Open share card modal for a verse
   */
  openShareCard(verseId: string, reference: string, text: string): void {
    this.shareCardVerseId = verseId;
    this.shareCardReference = reference;
    this.shareCardText = text;
    this.showShareCard = true;
  }

  /**
   * Close share card modal
   */
  closeShareCard(): void {
    this.showShareCard = false;
  }

  /**
   * Open verse comparison modal
   */
  openVerseComparison(verseId: string, reference: string): void {
    this.comparisonVerseId = verseId;
    this.comparisonReference = reference;
    this.showVerseComparison = true;
  }

  /**
   * Close verse comparison modal
   */
  closeVerseComparison(): void {
    this.showVerseComparison = false;
  }

  /**
   * Toggle highlight on the currently selected/highlighted verse
   */
  private toggleHighlightSelectedVerse(): void {
    const verseId = this.stateService.getHighlightedVerseId();
    const chapterId = this.stateService.getCurrentChapterId();
    const bibleId = this.stateService.getCurrentBibleId();
    if (!verseId || !chapterId || !bibleId) return;

    const existing = this.userDataService.getHighlight(verseId);
    if (existing) {
      this.userDataService.removeHighlight(verseId);
    } else {
      this.userDataService.addHighlight({
        bibleId,
        chapterId,
        verseId,
        color: 'yellow',
        reference: verseId,
      });
    }
  }

  /**
   * Toggle fullscreen reading mode (hides header, nav, etc.)
   */
  toggleFullscreenReading(): void {
    this.isFullscreenReading = !this.isFullscreenReading;
  }

  /**
   * Navigate to a cross-referenced verse
   */
  onCrossRefNavigate(data: { verseId: string; reference: string }): void {
    const bibleId = this.stateService.getCurrentBibleId();
    if (!bibleId) return;

    // Extract chapter ID from verse ID (e.g., "GEN.1.1" -> "GEN.1")
    const parts = data.verseId.split('.');
    if (parts.length >= 2) {
      const chapterId = `${parts[0]}.${parts[1]}`;
      const bookId = parts[0];
      this.stateService.setSelectedBookId(bookId);
      this.stateService.setSelectedChapterId(chapterId);
      this.stateService.setHighlightedVerseId(data.verseId);
    }
  }

  /**
   * Check if a chapter is currently loaded
   */
  get hasChapter(): boolean {
    return !!this.stateService.getCurrentChapterId();
  }
}
