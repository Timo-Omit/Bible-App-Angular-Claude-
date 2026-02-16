import { Component, OnInit, OnDestroy, Input, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { UserDataService } from '../../../../core/services/user-data.service';
import { ReadingProgress } from '../../../../models';

/**
 * Reading Progress Component
 * Shows overall Bible reading progress with a visual progress bar
 */
@Component({
  selector: 'app-reading-progress',
  imports: [CommonModule],
  templateUrl: './reading-progress.html',
  styleUrl: './reading-progress.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReadingProgressComponent implements OnInit, OnDestroy {
  @Input() bibleId: string = '';
  @Input() bibleName: string = 'Bible';

  progress: ReadingProgress | null = null;
  progressPercentage: number = 0;
  isExpanded: boolean = false;

  // Bible statistics
  readonly totalChapters = 1189;
  readonly oldTestamentChapters = 929;
  readonly newTestamentChapters = 260;

  private destroy$ = new Subject<void>();

  constructor(
    private userDataService: UserDataService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProgress();

    // Subscribe to reading progress changes
    this.userDataService.readingProgress$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadProgress();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadProgress(): void {
    if (this.bibleId) {
      this.progress = this.userDataService.getReadingProgress(this.bibleId);
      this.progressPercentage = this.userDataService.getOverallReadingPercentage(this.bibleId);
      this.cdr.markForCheck();
    }
  }

  toggleExpanded(): void {
    this.isExpanded = !this.isExpanded;
  }

  get chaptersRead(): number {
    return this.progress?.chaptersRead.length ?? 0;
  }

  get remainingChapters(): number {
    return this.totalChapters - this.chaptersRead;
  }

  get progressBarWidth(): string {
    return `${this.progressPercentage}%`;
  }

  get motivationalMessage(): string {
    if (this.progressPercentage === 0) {
      return 'Begin your journey through the sacred texts';
    } else if (this.progressPercentage < 10) {
      return 'A great journey begins with a single step';
    } else if (this.progressPercentage < 25) {
      return 'Well begun is half done - keep reading!';
    } else if (this.progressPercentage < 50) {
      return 'You\'re making excellent progress!';
    } else if (this.progressPercentage < 75) {
      return 'Over halfway there - impressive dedication!';
    } else if (this.progressPercentage < 100) {
      return 'The finish line is in sight!';
    } else {
      return 'Congratulations! You\'ve read the entire Bible!';
    }
  }

  get estimatedDaysRemaining(): number {
    if (this.chaptersRead === 0) return this.totalChapters;
    // Assume 1 chapter per day reading pace
    return this.remainingChapters;
  }
}
