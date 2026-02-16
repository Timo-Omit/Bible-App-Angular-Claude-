import { Component, OnInit, OnDestroy, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { UserDataService } from '../../../../core/services/user-data.service';
import { ReadingHistoryEntry } from '../../../../models';

/**
 * Reading History Component
 * Shows recently read chapters for quick navigation
 */
@Component({
  selector: 'app-reading-history',
  imports: [CommonModule],
  templateUrl: './reading-history.html',
  styleUrl: './reading-history.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReadingHistory implements OnInit, OnDestroy {
  @Output() navigateToChapter = new EventEmitter<{
    bibleId: string;
    bookId: string;
    chapterId: string;
  }>();

  historyEntries: ReadingHistoryEntry[] = [];
  isExpanded: boolean = false;

  private destroy$ = new Subject<void>();

  constructor(
    private userDataService: UserDataService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.userDataService.history$
      .pipe(takeUntil(this.destroy$))
      .subscribe((history) => {
        this.historyEntries = history.slice(0, 10);
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleExpanded(): void {
    this.isExpanded = !this.isExpanded;
  }

  onSelectEntry(entry: ReadingHistoryEntry): void {
    this.navigateToChapter.emit({
      bibleId: entry.bibleId,
      bookId: entry.bookId,
      chapterId: entry.chapterId,
    });
  }

  clearHistory(): void {
    this.userDataService.clearHistory();
  }

  getTimeAgo(timestamp: number): string {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return new Date(timestamp).toLocaleDateString();
  }

  /**
   * TrackBy function for history entries - improves ngFor performance
   */
  trackByEntryId(index: number, entry: ReadingHistoryEntry): string {
    return `${entry.chapterId}-${entry.timestamp}`;
  }
}
