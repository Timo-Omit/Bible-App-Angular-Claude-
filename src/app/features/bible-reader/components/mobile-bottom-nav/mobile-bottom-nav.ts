import {
  Component,
  Output,
  EventEmitter,
  Input,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Mobile Bottom Navigation Component
 * Provides quick-access navigation buttons at the bottom of the screen
 * for touch-friendly mobile interactions.
 * Only visible on small screens (controlled via CSS media query).
 */
@Component({
  selector: 'app-mobile-bottom-nav',
  imports: [CommonModule],
  templateUrl: './mobile-bottom-nav.html',
  styleUrl: './mobile-bottom-nav.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileBottomNav {
  @Input() hasChapter = false;
  @Input() isFullscreen = false;

  @Output() previousChapter = new EventEmitter<void>();
  @Output() nextChapter = new EventEmitter<void>();
  @Output() toggleFullscreen = new EventEmitter<void>();
  @Output() openBookmarks = new EventEmitter<void>();
  @Output() openSearch = new EventEmitter<void>();

  onPrevious(): void {
    this.previousChapter.emit();
  }

  onNext(): void {
    this.nextChapter.emit();
  }

  onToggleFullscreen(): void {
    this.toggleFullscreen.emit();
  }

  onOpenBookmarks(): void {
    this.openBookmarks.emit();
  }

  onOpenSearch(): void {
    this.openSearch.emit();
  }
}
