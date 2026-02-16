import { Component, OnInit, OnDestroy, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { UserDataService } from '../../../../core/services/user-data.service';
import { Bookmark } from '../../../../models';

/**
 * Bookmarks Panel Component
 * Displays and manages saved bookmarks
 */
@Component({
  selector: 'app-bookmarks-panel',
  imports: [CommonModule],
  templateUrl: './bookmarks-panel.html',
  styleUrl: './bookmarks-panel.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookmarksPanel implements OnInit, OnDestroy {
  @Output() navigateToVerse = new EventEmitter<{
    bibleId: string;
    bookId: string;
    chapterId: string;
    verseId?: string;
  }>();

  @Output() close = new EventEmitter<void>();

  bookmarks: Bookmark[] = [];
  isVisible: boolean = false;

  private destroy$ = new Subject<void>();

  constructor(
    private userDataService: UserDataService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.userDataService.bookmarks$
      .pipe(takeUntil(this.destroy$))
      .subscribe((bookmarks) => {
        this.bookmarks = bookmarks.sort((a, b) => b.createdAt - a.createdAt);
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  open(): void {
    this.isVisible = true;
  }

  onClose(): void {
    this.isVisible = false;
    this.close.emit();
  }

  onSelectBookmark(bookmark: Bookmark): void {
    this.navigateToVerse.emit({
      bibleId: bookmark.bibleId,
      bookId: bookmark.bookId,
      chapterId: bookmark.chapterId,
      verseId: bookmark.verseId,
    });
    this.onClose();
  }

  removeBookmark(bookmark: Bookmark, event: Event): void {
    event.stopPropagation();
    this.userDataService.removeBookmark(bookmark.id);
  }

  getFormattedDate(timestamp: number): string {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  /**
   * TrackBy function for bookmarks list - improves ngFor performance
   */
  trackByBookmarkId(index: number, bookmark: Bookmark): string {
    return bookmark.id;
  }
}
