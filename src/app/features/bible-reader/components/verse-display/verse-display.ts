import { Component, Input, AfterViewChecked, ElementRef, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Verse Display Component
 * Renders HTML verse content from the Bible API
 *
 * Features:
 * - Safe HTML rendering with DomSanitizer
 * - Verse highlighting for search results
 * - Smooth scrolling to highlighted verses
 * - Click-to-copy verse functionality (YouVersion-inspired)
 * - Verse selection and sharing
 * - Reading progress indicator
 * - Pure presentational component (no business logic)
 */
@Component({
  selector: 'app-verse-display',
  imports: [CommonModule],
  templateUrl: './verse-display.html',
  styleUrl: './verse-display.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VerseDisplay implements AfterViewChecked {

  @Input() verseContent: string | null = null;
  @Input() highlightedVerseId: string | null = null;

  private previousHighlightedVerse: string | null = null;
  selectedVerses: Set<string> = new Set();
  showCopyTooltip = false;
  tooltipMessage = '';
  readingProgress = 0;

  constructor(
    private sanitizer: DomSanitizer,
    private elementRef: ElementRef
  ) {}

  /**
   * Get sanitized HTML content
   * Sanitizes the HTML to prevent XSS attacks while allowing safe HTML tags
   */
  get sanitizedContent(): SafeHtml {
    if (!this.verseContent) {
      return '';
    }
    return this.sanitizer.sanitize(1, this.verseContent) || '';
  }

  /**
   * After view is checked, handle verse highlighting and scrolling
   */
  ngAfterViewChecked(): void {
    // Only process if highlighted verse has changed
    if (this.highlightedVerseId && this.highlightedVerseId !== this.previousHighlightedVerse) {
      this.highlightAndScrollToVerse(this.highlightedVerseId);
      this.previousHighlightedVerse = this.highlightedVerseId;
    }
  }

  /**
   * Highlight and scroll to a specific verse
   * @param verseId - The verse ID to highlight (e.g., 'GEN.1.1')
   */
  private highlightAndScrollToVerse(verseId: string): void {
    // Remove previous highlights
    const previousHighlights = this.elementRef.nativeElement.querySelectorAll('.verse-highlighted');
    previousHighlights.forEach((el: HTMLElement) => {
      el.classList.remove('verse-highlighted');
    });

    // Find and highlight the target verse
    // The API returns spans with data-id or id attributes
    const verseElement = this.elementRef.nativeElement.querySelector(
      `[data-id="${verseId}"], #${verseId}, [id="${verseId}"]`
    );

    if (verseElement) {
      verseElement.classList.add('verse-highlighted');

      // Smooth scroll to the verse
      setTimeout(() => {
        verseElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }, 100);
    }
  }

  /**
   * Track reading progress as user scrolls (Logos-inspired)
   */
  @HostListener('scroll', ['$event'])
  onScroll(event: Event): void {
    const element = event.target as HTMLElement;
    const scrollTop = element.scrollTop;
    const scrollHeight = element.scrollHeight - element.clientHeight;
    this.readingProgress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
  }

  /**
   * Copy verse to clipboard (YouVersion-inspired)
   */
  copyVerse(verseElement: HTMLElement): void {
    const verseText = verseElement.textContent || '';
    const verseNumber = verseElement.querySelector('.v')?.textContent || '';

    navigator.clipboard.writeText(verseText).then(() => {
      this.showTooltip(`Verse ${verseNumber} copied!`);
    }).catch(() => {
      this.showTooltip('Failed to copy');
    });
  }

  /**
   * Show tooltip message
   */
  private showTooltip(message: string): void {
    this.tooltipMessage = message;
    this.showCopyTooltip = true;
    setTimeout(() => {
      this.showCopyTooltip = false;
    }, 2000);
  }

  /**
   * Toggle verse selection (for multi-verse copy/share)
   */
  toggleVerseSelection(verseId: string): void {
    if (this.selectedVerses.has(verseId)) {
      this.selectedVerses.delete(verseId);
    } else {
      this.selectedVerses.add(verseId);
    }
  }

  /**
   * Copy all selected verses
   */
  copySelectedVerses(): void {
    const selectedText = Array.from(this.selectedVerses)
      .map(id => {
        const element = this.elementRef.nativeElement.querySelector(`[id="${id}"]`);
        return element?.textContent || '';
      })
      .join('\n\n');

    if (selectedText) {
      navigator.clipboard.writeText(selectedText).then(() => {
        this.showTooltip(`${this.selectedVerses.size} verses copied!`);
        this.selectedVerses.clear();
      });
    }
  }
}
