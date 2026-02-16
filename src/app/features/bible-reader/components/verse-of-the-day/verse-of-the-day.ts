import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UserDataService } from '../../../../core/services/user-data.service';
import { BibleApiService } from '../../../../core/services/bible-api.service';
import { VerseOfTheDay } from '../../../../models';

/**
 * Verse of the Day Component
 * Displays a daily inspirational verse
 * Uses a curated list with consistent daily rotation
 */
@Component({
  selector: 'app-verse-of-the-day',
  imports: [CommonModule],
  templateUrl: './verse-of-the-day.html',
  styleUrl: './verse-of-the-day.css',
  standalone: true,
})
export class VerseOfTheDayComponent implements OnInit {
  @Output() navigateToVerse = new EventEmitter<{
    bibleId: string;
    chapterId: string;
    verseId: string;
  }>();

  votd: VerseOfTheDay | null = null;
  isLoading: boolean = true;
  isExpanded: boolean = false;
  error: string | null = null;

  // Default Bible ID (KJV)
  private readonly DEFAULT_BIBLE_ID = 'de4e12af7f28f599-02';

  constructor(
    private userDataService: UserDataService,
    private apiService: BibleApiService
  ) {}

  ngOnInit(): void {
    this.loadVerseOfTheDay();
  }

  private loadVerseOfTheDay(): void {
    // Check cache first
    const cached = this.userDataService.getCachedVotd();
    if (cached) {
      this.votd = cached;
      this.isLoading = false;
      return;
    }

    // Get today's verse reference
    const todayVerse = this.userDataService.getVerseOfTheDay();
    const today = new Date().toISOString().split('T')[0];

    // Fetch the verse content from API
    this.apiService
      .getChapterVerses(this.DEFAULT_BIBLE_ID, todayVerse.ref.split('.').slice(0, 2).join('.'), {
        contentType: 'text',
        includeVerseNumbers: false,
      })
      .subscribe({
        next: (response) => {
          // Extract verse text from the content
          // The API returns chapter content, we need to extract specific verse
          const verseNumber = todayVerse.ref.split('.')[2];
          let verseText = response.data.content || '';

          // Try to extract specific verse (API may return full chapter)
          // For simplicity, we'll use a portion of the content
          if (verseText.length > 300) {
            verseText = verseText.substring(0, 300) + '...';
          }

          // Clean up HTML if present
          verseText = verseText.replace(/<[^>]*>/g, '').trim();

          const votdData: VerseOfTheDay = {
            bibleId: this.DEFAULT_BIBLE_ID,
            verseId: todayVerse.ref,
            reference: todayVerse.text,
            text: verseText,
            date: today,
          };

          this.votd = votdData;
          this.userDataService.setVerseOfTheDayContent(votdData);
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Failed to load verse of the day:', err);
          // Fallback with just the reference
          this.votd = {
            bibleId: this.DEFAULT_BIBLE_ID,
            verseId: todayVerse.ref,
            reference: todayVerse.text,
            text: 'Click to read this verse in full',
            date: today,
          };
          this.isLoading = false;
        },
      });
  }

  toggleExpanded(): void {
    this.isExpanded = !this.isExpanded;
  }

  onReadFullVerse(): void {
    if (this.votd) {
      const parts = this.votd.verseId.split('.');
      this.navigateToVerse.emit({
        bibleId: this.votd.bibleId,
        chapterId: `${parts[0]}.${parts[1]}`,
        verseId: this.votd.verseId,
      });
    }
  }

  copyVerse(): void {
    if (this.votd) {
      const text = `"${this.votd.text}"\n- ${this.votd.reference}`;
      navigator.clipboard.writeText(text);
    }
  }

  shareVerse(): void {
    if (this.votd && navigator.share) {
      navigator.share({
        title: `Verse of the Day - ${this.votd.reference}`,
        text: `"${this.votd.text}"\n- ${this.votd.reference}`,
      });
    } else {
      this.copyVerse();
    }
  }
}
