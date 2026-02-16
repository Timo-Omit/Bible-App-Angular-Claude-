import {
  Component,
  Output,
  EventEmitter,
  ElementRef,
  OnInit,
  OnDestroy,
  NgZone,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Swipe Navigation Component
 * Wraps content and detects horizontal swipe gestures for chapter navigation.
 * Also provides visual swipe indicators on the edges of the screen.
 */
@Component({
  selector: 'app-swipe-navigation',
  imports: [CommonModule],
  templateUrl: './swipe-navigation.html',
  styleUrl: './swipe-navigation.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SwipeNavigation implements OnInit, OnDestroy {
  @Output() swipeLeft = new EventEmitter<void>();
  @Output() swipeRight = new EventEmitter<void>();

  swipeIndicator: 'left' | 'right' | null = null;
  swipeProgress = 0;

  private startX = 0;
  private startY = 0;
  private currentX = 0;
  private isSwiping = false;
  private readonly SWIPE_THRESHOLD = 80;
  private readonly SWIPE_MAX_Y = 60;

  private boundTouchStart: ((e: TouchEvent) => void) | null = null;
  private boundTouchMove: ((e: TouchEvent) => void) | null = null;
  private boundTouchEnd: ((e: TouchEvent) => void) | null = null;

  constructor(
    private el: ElementRef,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.ngZone.runOutsideAngular(() => {
      const element = this.el.nativeElement;

      this.boundTouchStart = (e: TouchEvent) => this.onTouchStart(e);
      this.boundTouchMove = (e: TouchEvent) => this.onTouchMove(e);
      this.boundTouchEnd = (e: TouchEvent) => this.onTouchEnd(e);

      element.addEventListener('touchstart', this.boundTouchStart, { passive: true });
      element.addEventListener('touchmove', this.boundTouchMove, { passive: false });
      element.addEventListener('touchend', this.boundTouchEnd, { passive: true });
    });
  }

  ngOnDestroy(): void {
    const element = this.el.nativeElement;
    if (this.boundTouchStart) element.removeEventListener('touchstart', this.boundTouchStart);
    if (this.boundTouchMove) element.removeEventListener('touchmove', this.boundTouchMove);
    if (this.boundTouchEnd) element.removeEventListener('touchend', this.boundTouchEnd);
  }

  private onTouchStart(e: TouchEvent): void {
    const touch = e.touches[0];
    this.startX = touch.clientX;
    this.startY = touch.clientY;
    this.currentX = touch.clientX;
    this.isSwiping = false;
  }

  private onTouchMove(e: TouchEvent): void {
    const touch = e.touches[0];
    const diffX = touch.clientX - this.startX;
    const diffY = Math.abs(touch.clientY - this.startY);

    // Only track horizontal swipes (not vertical scrolling)
    if (diffY > this.SWIPE_MAX_Y && !this.isSwiping) {
      return;
    }

    if (Math.abs(diffX) > 20) {
      this.isSwiping = true;
    }

    if (this.isSwiping) {
      e.preventDefault();
      this.currentX = touch.clientX;
      const progress = Math.min(Math.abs(diffX) / this.SWIPE_THRESHOLD, 1);

      this.ngZone.run(() => {
        this.swipeProgress = progress;
        this.swipeIndicator = diffX > 0 ? 'right' : 'left';
      });
    }
  }

  private onTouchEnd(e: TouchEvent): void {
    if (!this.isSwiping) return;

    const diffX = this.currentX - this.startX;

    this.ngZone.run(() => {
      if (Math.abs(diffX) >= this.SWIPE_THRESHOLD) {
        if (diffX > 0) {
          this.swipeRight.emit(); // Swipe right = previous chapter
        } else {
          this.swipeLeft.emit(); // Swipe left = next chapter
        }
      }

      this.swipeIndicator = null;
      this.swipeProgress = 0;
      this.isSwiping = false;
    });
  }
}
