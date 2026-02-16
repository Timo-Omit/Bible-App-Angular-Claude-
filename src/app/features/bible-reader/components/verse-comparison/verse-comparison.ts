import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { BibleApiService } from '../../../../core/services/bible-api.service';
import { Bible } from '../../../../models';

interface ComparisonVerse {
  bibleId: string;
  bibleName: string;
  text: string;
  loading: boolean;
  error: boolean;
}

@Component({
  selector: 'app-verse-comparison',
  imports: [CommonModule, FormsModule],
  templateUrl: './verse-comparison.html',
  styleUrl: './verse-comparison.css',
  standalone: true,
})
export class VerseComparison implements OnInit, OnDestroy {
  @Input() isVisible: boolean = false;
  @Input() verseId: string = '';
  @Input() reference: string = '';
  @Input() currentBibleId: string = '';

  @Output() closed = new EventEmitter<void>();

  availableBibles: Bible[] = [];
  selectedBibles: string[] = [];
  comparisonVerses: ComparisonVerse[] = [];
  isLoading: boolean = false;

  private destroy$ = new Subject<void>();

  constructor(private bibleApiService: BibleApiService) {}

  ngOnInit(): void {
    this.loadAvailableBibles();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadAvailableBibles(): void {
    this.bibleApiService.getBibles()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.availableBibles = response.data || [];
          // Pre-select current Bible and a few popular ones
          this.preSelectBibles();
        },
        error: (error) => {
          console.error('Failed to load bibles:', error);
        }
      });
  }

  private preSelectBibles(): void {
    const popularBibleIds = [
      'de4e12af7f28f599-02', // KJV
      '9879dbb7cfe39e4d-04', // WEB
      '592420522e16049f-01', // BSB
    ];

    this.selectedBibles = [this.currentBibleId];

    // Add other popular bibles if available
    for (const id of popularBibleIds) {
      if (id !== this.currentBibleId && this.availableBibles.some(b => b.id === id)) {
        this.selectedBibles.push(id);
        if (this.selectedBibles.length >= 3) break;
      }
    }

    if (this.verseId && this.selectedBibles.length > 0) {
      this.loadComparison();
    }
  }

  toggleBible(bibleId: string): void {
    const index = this.selectedBibles.indexOf(bibleId);
    if (index > -1) {
      this.selectedBibles.splice(index, 1);
    } else if (this.selectedBibles.length < 5) {
      this.selectedBibles.push(bibleId);
    }
  }

  isBibleSelected(bibleId: string): boolean {
    return this.selectedBibles.includes(bibleId);
  }

  loadComparison(): void {
    if (!this.verseId || this.selectedBibles.length === 0) return;

    this.isLoading = true;
    this.comparisonVerses = this.selectedBibles.map(bibleId => ({
      bibleId,
      bibleName: this.getBibleName(bibleId),
      text: '',
      loading: true,
      error: false
    }));

    // Extract chapter from verse ID (e.g., "GEN.1.1" -> "GEN.1")
    const parts = this.verseId.split('.');
    const chapterId = parts.slice(0, 2).join('.');

    // Load verses from each Bible in parallel
    this.selectedBibles.forEach((bibleId, index) => {
      this.bibleApiService.getVerseText(bibleId, this.verseId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.comparisonVerses[index].text = this.stripHtml(response.data?.content || 'Verse not available');
            this.comparisonVerses[index].loading = false;
          },
          error: () => {
            this.comparisonVerses[index].text = 'Unable to load verse';
            this.comparisonVerses[index].loading = false;
            this.comparisonVerses[index].error = true;
          }
        });
    });

    this.isLoading = false;
  }

  private stripHtml(html: string): string {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  }

  private getBibleName(bibleId: string): string {
    const bible = this.availableBibles.find(b => b.id === bibleId);
    return bible?.abbreviation || bible?.name || 'Unknown';
  }

  close(): void {
    this.closed.emit();
  }

  copyAll(): void {
    const text = this.comparisonVerses
      .filter(v => !v.error && v.text)
      .map(v => `${v.bibleName}:\n${v.text}`)
      .join('\n\n');

    navigator.clipboard.writeText(`${this.reference}\n\n${text}`);
  }
}
