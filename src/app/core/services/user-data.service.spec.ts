import { TestBed } from '@angular/core/testing';
import { UserDataService } from './user-data.service';
import { firstValueFrom } from 'rxjs';

describe('UserDataService', () => {
  let service: UserDataService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserDataService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ==================== BOOKMARKS ====================

  describe('bookmarks', () => {
    const sampleBookmark = {
      bibleId: 'KJV',
      bookId: 'GEN',
      chapterId: 'GEN.1',
      verseId: 'GEN.1.1',
      reference: 'Genesis 1:1',
      text: 'In the beginning...',
    };

    it('should add a bookmark', () => {
      const bookmark = service.addBookmark(sampleBookmark);
      expect(bookmark.id).toBeTruthy();
      expect(bookmark.createdAt).toBeGreaterThan(0);
      expect(bookmark.reference).toBe('Genesis 1:1');
    });

    it('should persist bookmarks in localStorage', () => {
      service.addBookmark(sampleBookmark);
      const stored = JSON.parse(localStorage.getItem('bible_app_bookmarks') || '[]');
      expect(stored.length).toBe(1);
      expect(stored[0].reference).toBe('Genesis 1:1');
    });

    it('should emit bookmarks via observable', async () => {
      service.addBookmark(sampleBookmark);
      const bookmarks = await firstValueFrom(service.bookmarks$);
      expect(bookmarks.length).toBe(1);
    });

    it('should remove a bookmark', () => {
      const bookmark = service.addBookmark(sampleBookmark);
      service.removeBookmark(bookmark.id);
      expect(service.getBookmarks().length).toBe(0);
    });

    it('should check if a verse is bookmarked', () => {
      service.addBookmark(sampleBookmark);
      expect(service.isBookmarked('GEN.1', 'GEN.1.1')).toBe(true);
      expect(service.isBookmarked('GEN.2', 'GEN.2.1')).toBe(false);
    });

    it('should get bookmark by verse', () => {
      service.addBookmark(sampleBookmark);
      const found = service.getBookmarkByVerse('GEN.1', 'GEN.1.1');
      expect(found).toBeTruthy();
      expect(found!.reference).toBe('Genesis 1:1');
    });

    it('should move bookmark to collection', () => {
      const bookmark = service.addBookmark(sampleBookmark);
      service.moveBookmarkToCollection(bookmark.id, 'collection-1');
      const updated = service.getBookmarks().find(b => b.id === bookmark.id);
      expect(updated?.collectionId).toBe('collection-1');
    });

    it('should filter bookmarks by collection', () => {
      const b1 = service.addBookmark({ ...sampleBookmark, reference: 'Gen 1:1' });
      const b2 = service.addBookmark({ ...sampleBookmark, reference: 'Gen 1:2', verseId: 'GEN.1.2' });
      service.moveBookmarkToCollection(b1.id, 'fav');
      expect(service.getBookmarksByCollection('fav').length).toBe(1);
    });
  });

  // ==================== COLLECTIONS ====================

  describe('collections', () => {
    it('should initialize default collections', () => {
      const collections = service.getCollections();
      expect(collections.length).toBeGreaterThanOrEqual(5);
    });

    it('should add a collection', () => {
      const collection = service.addCollection({
        name: 'Test',
        color: '#ff0000',
        icon: '🔴',
      });
      expect(collection.id).toBeTruthy();
      expect(collection.name).toBe('Test');
    });

    it('should update a collection', () => {
      const collection = service.addCollection({
        name: 'Test',
        color: '#ff0000',
        icon: '🔴',
      });
      service.updateCollection(collection.id, { name: 'Updated' });
      const found = service.getCollections().find(c => c.id === collection.id);
      expect(found?.name).toBe('Updated');
    });

    it('should remove a collection and unlink bookmarks', () => {
      const collection = service.addCollection({
        name: 'ToRemove',
        color: '#ff0000',
        icon: '🔴',
      });
      const bookmark = service.addBookmark({
        bibleId: 'KJV',
        bookId: 'GEN',
        chapterId: 'GEN.1',
        reference: 'Genesis 1:1',
        collectionId: collection.id,
      });
      service.removeCollection(collection.id);

      const collections = service.getCollections();
      expect(collections.find(c => c.id === collection.id)).toBeUndefined();

      const updatedBookmark = service.getBookmarks().find(b => b.id === bookmark.id);
      expect(updatedBookmark?.collectionId).toBeUndefined();
    });
  });

  // ==================== HIGHLIGHTS ====================

  describe('highlights', () => {
    const sampleHighlight = {
      bibleId: 'KJV',
      chapterId: 'GEN.1',
      verseId: 'GEN.1.1',
      color: 'yellow' as const,
      reference: 'Genesis 1:1',
    };

    it('should add a highlight', () => {
      const highlight = service.addHighlight(sampleHighlight);
      expect(highlight.id).toBeTruthy();
      expect(highlight.color).toBe('yellow');
    });

    it('should replace existing highlight for same verse', () => {
      service.addHighlight(sampleHighlight);
      service.addHighlight({ ...sampleHighlight, color: 'blue' });
      const highlights = service.getHighlightsForChapter('GEN.1');
      expect(highlights.length).toBe(1);
      expect(highlights[0].color).toBe('blue');
    });

    it('should remove a highlight', () => {
      service.addHighlight(sampleHighlight);
      service.removeHighlight('GEN.1.1');
      expect(service.getHighlight('GEN.1.1')).toBeUndefined();
    });

    it('should update highlight color', () => {
      service.addHighlight(sampleHighlight);
      service.updateHighlightColor('GEN.1.1', 'pink');
      const highlight = service.getHighlight('GEN.1.1');
      expect(highlight?.color).toBe('pink');
    });

    it('should get highlights for a chapter', () => {
      service.addHighlight(sampleHighlight);
      service.addHighlight({
        ...sampleHighlight,
        verseId: 'GEN.1.2',
        reference: 'Genesis 1:2',
      });
      expect(service.getHighlightsForChapter('GEN.1').length).toBe(2);
      expect(service.getHighlightsForChapter('GEN.2').length).toBe(0);
    });
  });

  // ==================== NOTES ====================

  describe('notes', () => {
    const sampleNote = {
      bibleId: 'KJV',
      chapterId: 'GEN.1',
      verseId: 'GEN.1.1',
      reference: 'Genesis 1:1',
      content: 'This is the beginning.',
    };

    it('should add a note', () => {
      const note = service.addNote(sampleNote);
      expect(note.id).toBeTruthy();
      expect(note.content).toBe('This is the beginning.');
      expect(note.createdAt).toBe(note.updatedAt);
    });

    it('should update a note', () => {
      const note = service.addNote(sampleNote);
      service.updateNote(note.id, 'Updated content');
      const notes = service.getNotes();
      const updated = notes.find(n => n.id === note.id);
      expect(updated?.content).toBe('Updated content');
      expect(updated!.updatedAt).toBeGreaterThanOrEqual(updated!.createdAt);
    });

    it('should remove a note', () => {
      const note = service.addNote(sampleNote);
      service.removeNote(note.id);
      expect(service.getNotes().length).toBe(0);
    });

    it('should get notes for chapter', () => {
      service.addNote(sampleNote);
      expect(service.getNotesForChapter('GEN.1').length).toBe(1);
      expect(service.getNotesForChapter('GEN.2').length).toBe(0);
    });

    it('should get notes for verse', () => {
      service.addNote(sampleNote);
      expect(service.getNotesForVerse('GEN.1.1').length).toBe(1);
      expect(service.getNotesForVerse('GEN.1.2').length).toBe(0);
    });
  });

  // ==================== READING HISTORY ====================

  describe('reading history', () => {
    const sampleEntry = {
      bibleId: 'KJV',
      bibleName: 'King James Version',
      bookId: 'GEN',
      bookName: 'Genesis',
      chapterId: 'GEN.1',
      chapterNumber: '1',
      reference: 'Genesis 1',
    };

    it('should add a history entry', () => {
      service.addHistoryEntry(sampleEntry);
      const history = service.getHistory();
      expect(history.length).toBe(1);
      expect(history[0].reference).toBe('Genesis 1');
    });

    it('should deduplicate same chapter', () => {
      service.addHistoryEntry(sampleEntry);
      service.addHistoryEntry(sampleEntry);
      expect(service.getHistory().length).toBe(1);
    });

    it('should add newest entry at beginning', () => {
      service.addHistoryEntry(sampleEntry);
      service.addHistoryEntry({ ...sampleEntry, chapterId: 'GEN.2', chapterNumber: '2', reference: 'Genesis 2' });
      const history = service.getHistory();
      expect(history[0].reference).toBe('Genesis 2');
    });

    it('should limit history to 50 entries', () => {
      for (let i = 1; i <= 55; i++) {
        service.addHistoryEntry({
          ...sampleEntry,
          chapterId: `GEN.${i}`,
          chapterNumber: `${i}`,
          reference: `Genesis ${i}`,
        });
      }
      expect(service.getHistory().length).toBe(50);
    });

    it('should get recent history with limit', () => {
      for (let i = 1; i <= 15; i++) {
        service.addHistoryEntry({
          ...sampleEntry,
          chapterId: `GEN.${i}`,
          chapterNumber: `${i}`,
          reference: `Genesis ${i}`,
        });
      }
      expect(service.getRecentHistory(5).length).toBe(5);
    });

    it('should clear history', () => {
      service.addHistoryEntry(sampleEntry);
      service.clearHistory();
      expect(service.getHistory().length).toBe(0);
    });
  });

  // ==================== PREFERENCES ====================

  describe('preferences', () => {
    it('should return default preferences', () => {
      const prefs = service.getPreferences();
      expect(prefs.fontSize).toBe(100);
      expect(prefs.fontFamily).toBe('serif');
      expect(prefs.showVerseNumbers).toBe(true);
      expect(prefs.highContrastMode).toBe(false);
    });

    it('should update preferences partially', () => {
      service.updatePreferences({ fontSize: 120, highContrastMode: true });
      const prefs = service.getPreferences();
      expect(prefs.fontSize).toBe(120);
      expect(prefs.highContrastMode).toBe(true);
      expect(prefs.fontFamily).toBe('serif'); // unchanged
    });

    it('should persist preferences', () => {
      service.updatePreferences({ fontSize: 150 });
      const stored = JSON.parse(localStorage.getItem('bible_app_preferences') || '{}');
      expect(stored.fontSize).toBe(150);
    });

    it('should reset preferences to defaults', () => {
      service.updatePreferences({ fontSize: 200, fontFamily: 'sans-serif' });
      service.resetPreferences();
      const prefs = service.getPreferences();
      expect(prefs.fontSize).toBe(100);
      expect(prefs.fontFamily).toBe('serif');
    });
  });

  // ==================== READING PLANS ====================

  describe('reading plans', () => {
    const samplePlan = {
      planId: 'bible-in-year',
      planName: 'Bible in a Year',
      startDate: Date.now(),
      currentDay: 1,
      completedDays: [] as number[],
    };

    it('should start a reading plan', () => {
      const plan = service.startReadingPlan(samplePlan);
      expect(plan.id).toBeTruthy();
      expect(plan.planName).toBe('Bible in a Year');
    });

    it('should complete a reading day', () => {
      const plan = service.startReadingPlan(samplePlan);
      service.completeReadingDay(plan.id, 1);
      const plans = service.getActiveReadingPlans();
      const updated = plans.find(p => p.id === plan.id);
      expect(updated?.completedDays).toContain(1);
      expect(updated?.currentDay).toBe(2);
    });

    it('should not duplicate completed days', () => {
      const plan = service.startReadingPlan(samplePlan);
      service.completeReadingDay(plan.id, 1);
      service.completeReadingDay(plan.id, 1);
      const plans = service.getActiveReadingPlans();
      const updated = plans.find(p => p.id === plan.id);
      expect(updated?.completedDays.filter(d => d === 1).length).toBe(1);
    });

    it('should remove a reading plan', () => {
      const plan = service.startReadingPlan(samplePlan);
      service.removeReadingPlan(plan.id);
      expect(service.getActiveReadingPlans().length).toBe(0);
    });
  });

  // ==================== SEARCH HISTORY ====================

  describe('search history', () => {
    it('should add search history entry', () => {
      service.addSearchHistory('love', 42);
      const history = service.getSearchHistory();
      expect(history.length).toBe(1);
      expect(history[0].query).toBe('love');
      expect(history[0].resultsCount).toBe(42);
    });

    it('should deduplicate search queries (case insensitive)', () => {
      service.addSearchHistory('Love', 42);
      service.addSearchHistory('love', 50);
      expect(service.getSearchHistory().length).toBe(1);
      expect(service.getSearchHistory()[0].resultsCount).toBe(50);
    });

    it('should limit search history to 20', () => {
      for (let i = 1; i <= 25; i++) {
        service.addSearchHistory(`query${i}`, i);
      }
      expect(service.getSearchHistory().length).toBe(20);
    });

    it('should clear search history', () => {
      service.addSearchHistory('test', 10);
      service.clearSearchHistory();
      expect(service.getSearchHistory().length).toBe(0);
    });
  });

  // ==================== READING PROGRESS ====================

  describe('reading progress', () => {
    it('should mark chapter as read', () => {
      service.markChapterAsRead('KJV', 'GEN.1');
      const progress = service.getReadingProgress('KJV');
      expect(progress).toBeTruthy();
      expect(progress!.chaptersRead).toContain('GEN.1');
    });

    it('should not duplicate chapter reads', () => {
      service.markChapterAsRead('KJV', 'GEN.1');
      service.markChapterAsRead('KJV', 'GEN.1');
      const progress = service.getReadingProgress('KJV');
      expect(progress!.chaptersRead.length).toBe(1);
    });

    it('should calculate overall reading percentage', () => {
      service.markChapterAsRead('KJV', 'GEN.1', 10);
      expect(service.getOverallReadingPercentage('KJV')).toBe(10);
    });

    it('should return 0% for unknown bible', () => {
      expect(service.getOverallReadingPercentage('UNKNOWN')).toBe(0);
    });
  });

  // ==================== EXPORT/IMPORT ====================

  describe('data export/import', () => {
    it('should export all data as JSON', () => {
      service.addBookmark({
        bibleId: 'KJV',
        bookId: 'GEN',
        chapterId: 'GEN.1',
        reference: 'Genesis 1:1',
      });
      const exported = service.exportAllData();
      const data = JSON.parse(exported);
      expect(data.bookmarks.length).toBe(1);
      expect(data.exportedAt).toBeTruthy();
    });

    it('should import data from JSON', () => {
      const data = {
        bookmarks: [{
          id: 'test-1',
          bibleId: 'KJV',
          bookId: 'GEN',
          chapterId: 'GEN.1',
          reference: 'Genesis 1:1',
          createdAt: Date.now(),
        }],
        preferences: {
          fontSize: 130,
          fontFamily: 'sans-serif',
          lineSpacing: 'relaxed',
          showVerseNumbers: false,
          continuousScrolling: true,
          autoPlayAudio: false,
          readingMode: 'sepia',
          highContrastMode: false,
          reduceMotion: false,
          notificationsEnabled: false,
        },
      };
      const result = service.importData(JSON.stringify(data));
      expect(result).toBe(true);
      expect(service.getBookmarks().length).toBe(1);
      expect(service.getPreferences().fontSize).toBe(130);
    });

    it('should return false for invalid JSON', () => {
      const result = service.importData('not-json');
      expect(result).toBe(false);
    });
  });
});
