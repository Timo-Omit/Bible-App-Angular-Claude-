import { TestBed } from '@angular/core/testing';
import { BibleStateService } from './bible-state.service';
import { firstValueFrom } from 'rxjs';

describe('BibleStateService', () => {
  let service: BibleStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BibleStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ==================== Initial State ====================

  describe('initial state', () => {
    it('should have null selectedBibleId', async () => {
      const value = await firstValueFrom(service.selectedBibleId$);
      expect(value).toBeNull();
    });

    it('should have null selectedBookId', async () => {
      const value = await firstValueFrom(service.selectedBookId$);
      expect(value).toBeNull();
    });

    it('should have null selectedChapterId', async () => {
      const value = await firstValueFrom(service.selectedChapterId$);
      expect(value).toBeNull();
    });

    it('should have null currentVerseContent', async () => {
      const value = await firstValueFrom(service.currentVerseContent$);
      expect(value).toBeNull();
    });

    it('should have false isLoading', async () => {
      const value = await firstValueFrom(service.isLoading$);
      expect(value).toBe(false);
    });

    it('should have null error', async () => {
      const value = await firstValueFrom(service.error$);
      expect(value).toBeNull();
    });
  });

  // ==================== Setters ====================

  describe('setters', () => {
    it('should set selectedBibleId', () => {
      service.setSelectedBibleId('KJV');
      expect(service.getCurrentBibleId()).toBe('KJV');
    });

    it('should set selectedBookId', () => {
      service.setSelectedBookId('GEN');
      expect(service.getCurrentBookId()).toBe('GEN');
    });

    it('should set selectedChapterId', () => {
      service.setSelectedChapterId('GEN.1');
      expect(service.getCurrentChapterId()).toBe('GEN.1');
    });

    it('should set currentVerseContent', () => {
      service.setCurrentVerseContent('<p>In the beginning...</p>');
      expect(service.getCurrentVerseContent()).toBe('<p>In the beginning...</p>');
    });

    it('should set highlightedVerseId', () => {
      service.setHighlightedVerseId('GEN.1.1');
      expect(service.getHighlightedVerseId()).toBe('GEN.1.1');
    });

    it('should set loading state', async () => {
      service.setLoading(true);
      const value = await firstValueFrom(service.isLoading$);
      expect(value).toBe(true);
    });

    it('should set error', async () => {
      service.setError('Network error');
      const value = await firstValueFrom(service.error$);
      expect(value).toBe('Network error');
    });
  });

  // ==================== Cascade Reset ====================

  describe('cascade resets', () => {
    it('should reset book, chapter, and verse when Bible changes', () => {
      service.setSelectedBibleId('KJV');
      service.setSelectedBookId('GEN');
      service.setSelectedChapterId('GEN.1');
      service.setCurrentVerseContent('<p>Content</p>');
      service.setHighlightedVerseId('GEN.1.1');

      // Change bible should cascade reset all below
      service.setSelectedBibleId('ESV');

      expect(service.getCurrentBibleId()).toBe('ESV');
      expect(service.getCurrentBookId()).toBeNull();
      expect(service.getCurrentChapterId()).toBeNull();
      expect(service.getCurrentVerseContent()).toBeNull();
      expect(service.getHighlightedVerseId()).toBeNull();
    });

    it('should reset chapter and verse when Book changes', () => {
      service.setSelectedBookId('GEN');
      service.setSelectedChapterId('GEN.1');
      service.setCurrentVerseContent('<p>Content</p>');
      service.setHighlightedVerseId('GEN.1.1');

      service.setSelectedBookId('EXO');

      expect(service.getCurrentBookId()).toBe('EXO');
      expect(service.getCurrentChapterId()).toBeNull();
      expect(service.getCurrentVerseContent()).toBeNull();
      expect(service.getHighlightedVerseId()).toBeNull();
    });

    it('should reset verse content when Chapter changes', () => {
      service.setSelectedChapterId('GEN.1');
      service.setCurrentVerseContent('<p>Content</p>');
      service.setHighlightedVerseId('GEN.1.1');

      service.setSelectedChapterId('GEN.2');

      expect(service.getCurrentChapterId()).toBe('GEN.2');
      expect(service.getCurrentVerseContent()).toBeNull();
      expect(service.getHighlightedVerseId()).toBeNull();
    });
  });

  // ==================== Reset All ====================

  describe('resetAll', () => {
    it('should reset all state to initial values', () => {
      service.setSelectedBibleId('KJV');
      service.setSelectedBookId('GEN');
      service.setSelectedChapterId('GEN.1');
      service.setCurrentVerseContent('<p>Content</p>');
      service.setHighlightedVerseId('GEN.1.1');
      service.setLoading(true);
      service.setError('Error');

      service.resetAll();

      expect(service.getCurrentBibleId()).toBeNull();
      expect(service.getCurrentBookId()).toBeNull();
      expect(service.getCurrentChapterId()).toBeNull();
      expect(service.getCurrentVerseContent()).toBeNull();
      expect(service.getHighlightedVerseId()).toBeNull();
    });
  });

  // ==================== Clear Error ====================

  describe('clearError', () => {
    it('should clear error message', async () => {
      service.setError('Something went wrong');
      service.clearError();
      const value = await firstValueFrom(service.error$);
      expect(value).toBeNull();
    });
  });
});
