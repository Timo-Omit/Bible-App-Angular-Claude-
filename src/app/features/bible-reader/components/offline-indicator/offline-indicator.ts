import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { OfflineCacheService } from '../../../../core/services/offline-cache.service';

/**
 * Offline Indicator Component
 * Shows a subtle banner when the user is offline,
 * along with the number of cached chapters available.
 */
@Component({
  selector: 'app-offline-indicator',
  imports: [CommonModule],
  templateUrl: './offline-indicator.html',
  styleUrl: './offline-indicator.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfflineIndicator implements OnInit, OnDestroy {
  isOnline = true;
  cachedCount = 0;
  private destroy$ = new Subject<void>();

  constructor(
    private offlineCache: OfflineCacheService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.offlineCache.isOnline$.pipe(takeUntil(this.destroy$)).subscribe((online) => {
      this.isOnline = online;
      this.cdr.markForCheck();
    });

    this.offlineCache.cachedCount$.pipe(takeUntil(this.destroy$)).subscribe((count) => {
      this.cachedCount = count;
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
