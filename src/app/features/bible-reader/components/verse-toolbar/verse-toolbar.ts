import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { UserDataService } from '../../../../core/services/user-data.service';
import { Highlight, HighlightColor, HIGHLIGHT_COLORS, Note, Bookmark } from '../../../../models';

/**
 * Verse Toolbar Component
 * Floating toolbar for verse interactions:
 * - Bookmark verse
 * - Highlight with colors
 * - Add personal notes
 * - Copy verse text
 * - Share verse
 */
@Component({
  selector: 'app-verse-toolbar',
  imports: [CommonModule, FormsModule],
  templateUrl: './verse-toolbar.html',
  styleUrl: './verse-toolbar.css',
  standalone: true,
})
export class VerseToolbar implements OnInit, OnDestroy {
  @Input() verseId: string = '';
  @Input() chapterId: string = '';
  @Input() bibleId: string = '';
  @Input() reference: string = '';
  @Input() verseText: string = '';
  @Input() position: { x: number; y: number } = { x: 0, y: 0 };
  @Input() isVisible: boolean = false;

  @Output() close = new EventEmitter<void>();
  @Output() bookmarkAdded = new EventEmitter<Bookmark>();
  @Output() highlightChanged = new EventEmitter<Highlight | null>();
  @Output() noteAdded = new EventEmitter<Note>();
  @Output() copySuccess = new EventEmitter<string>();

  highlightColors = HIGHLIGHT_COLORS;
  currentHighlight: Highlight | null = null;
  isBookmarked: boolean = false;
  showNoteInput: boolean = false;
  showHighlightPicker: boolean = false;
  noteText: string = '';
  existingNotes: Note[] = [];

  private destroy$ = new Subject<void>();

  constructor(private userDataService: UserDataService) {}

  ngOnInit(): void {
    this.loadVerseData();

    // Subscribe to updates
    this.userDataService.highlights$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.currentHighlight = this.userDataService.getHighlight(this.verseId) || null;
      });

    this.userDataService.bookmarks$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.isBookmarked = this.userDataService.isBookmarked(this.chapterId, this.verseId);
      });

    this.userDataService.notes$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.existingNotes = this.userDataService.getNotesForVerse(this.verseId);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadVerseData(): void {
    this.currentHighlight = this.userDataService.getHighlight(this.verseId) || null;
    this.isBookmarked = this.userDataService.isBookmarked(this.chapterId, this.verseId);
    this.existingNotes = this.userDataService.getNotesForVerse(this.verseId);
  }

  toggleBookmark(): void {
    if (this.isBookmarked) {
      const bookmark = this.userDataService.getBookmarkByVerse(this.chapterId, this.verseId);
      if (bookmark) {
        this.userDataService.removeBookmark(bookmark.id);
      }
    } else {
      const bookmark = this.userDataService.addBookmark({
        bibleId: this.bibleId,
        bookId: this.chapterId.split('.')[0],
        chapterId: this.chapterId,
        verseId: this.verseId,
        reference: this.reference,
        text: this.verseText.substring(0, 100),
      });
      this.bookmarkAdded.emit(bookmark);
    }
    this.isBookmarked = !this.isBookmarked;
  }

  toggleHighlightPicker(): void {
    this.showHighlightPicker = !this.showHighlightPicker;
    this.showNoteInput = false;
  }

  setHighlight(color: HighlightColor): void {
    const highlight = this.userDataService.addHighlight({
      bibleId: this.bibleId,
      chapterId: this.chapterId,
      verseId: this.verseId,
      color: color,
      reference: this.reference,
    });
    this.currentHighlight = highlight;
    this.highlightChanged.emit(highlight);
    this.showHighlightPicker = false;
  }

  removeHighlight(): void {
    this.userDataService.removeHighlight(this.verseId);
    this.currentHighlight = null;
    this.highlightChanged.emit(null);
    this.showHighlightPicker = false;
  }

  toggleNoteInput(): void {
    this.showNoteInput = !this.showNoteInput;
    this.showHighlightPicker = false;
  }

  saveNote(): void {
    if (this.noteText.trim()) {
      const note = this.userDataService.addNote({
        bibleId: this.bibleId,
        chapterId: this.chapterId,
        verseId: this.verseId,
        reference: this.reference,
        content: this.noteText.trim(),
      });
      this.noteAdded.emit(note);
      this.noteText = '';
      this.showNoteInput = false;
    }
  }

  copyVerse(): void {
    const textToCopy = `${this.verseText}\n- ${this.reference}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      this.copySuccess.emit('Verse copied!');
      this.close.emit();
    });
  }

  shareVerse(): void {
    const shareData = {
      title: this.reference,
      text: `${this.verseText}\n- ${this.reference}`,
    };

    if (navigator.share) {
      navigator.share(shareData).catch(() => {
        // Fallback to copy
        this.copyVerse();
      });
    } else {
      // Fallback to copy
      this.copyVerse();
    }
  }

  onClose(): void {
    this.showNoteInput = false;
    this.showHighlightPicker = false;
    this.close.emit();
  }

  getHighlightColorHex(color: HighlightColor): string {
    const found = HIGHLIGHT_COLORS.find((c) => c.name === color);
    return found ? found.hex : '#fff59d';
  }
}
