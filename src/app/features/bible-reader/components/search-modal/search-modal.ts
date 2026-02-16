import { Component, Input, Output, EventEmitter, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SearchResult } from '../../../../models';

/**
 * Search Modal Component
 * Displays search results in a modal overlay
 *
 * Features:
 * - Modal overlay with backdrop
 * - Scrollable results list
 * - Click result to navigate to verse
 * - Escape key to close
 * - Backdrop click to close
 */
@Component({
  selector: 'app-search-modal',
  imports: [CommonModule],
  templateUrl: './search-modal.html',
  styleUrl: './search-modal.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchModal {

  @Input() isVisible: boolean = false;
  @Input() results: SearchResult[] = [];
  @Input() isLoading: boolean = false;

  @Output() verseSelected = new EventEmitter<string>();
  @Output() modalClosed = new EventEmitter<void>();

  /**
   * Handle Escape key press to close modal
   */
  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isVisible) {
      this.closeModal();
    }
  }

  /**
   * Handle verse result click
   */
  onResultClick(result: SearchResult): void {
    this.verseSelected.emit(result.chapterId);
  }

  /**
   * Handle backdrop click (close modal)
   */
  onBackdropClick(event: MouseEvent): void {
    // Only close if clicking the backdrop itself, not the modal content
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.closeModal();
    }
  }

  /**
   * Close modal
   */
  closeModal(): void {
    this.modalClosed.emit();
  }

  /**
   * TrackBy function for search results - improves ngFor performance
   */
  trackByChapterId(index: number, result: SearchResult): string {
    return result.chapterId;
  }
}
