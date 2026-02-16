import { Component, Input, OnChanges, SimpleChanges, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

import { AudioService } from '../../../../core/services/audio.service';
import { BibleApiService } from '../../../../core/services/bible-api.service';

/**
 * Audio Player Component
 * Provides audio playback controls for Bible chapters
 *
 * Features:
 * - Play/pause toggle
 * - Progress bar with seeking
 * - Volume control
 * - Time display (current/total)
 * - Error handling for missing audio
 * - Automatic audio loading when chapter changes
 */
@Component({
  selector: 'app-audio-player',
  imports: [CommonModule],
  templateUrl: './audio-player.html',
  styleUrl: './audio-player.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AudioPlayer implements OnChanges, OnDestroy {

  @Input() chapterId: string | null = null;
  @Input() bibleId: string | null = null;

  // Observable streams from audio service
  isPlaying$: Observable<boolean>;
  currentTime$: Observable<number>;
  duration$: Observable<number>;
  volume$: Observable<number>;
  error$: Observable<string | null>;
  isLoading$: Observable<boolean>;

  // Audio availability
  hasAudio: boolean = false;
  audioError: boolean = false;

  constructor(
    private audioService: AudioService,
    private apiService: BibleApiService,
    private cdr: ChangeDetectorRef
  ) {
    // Subscribe to audio state observables
    this.isPlaying$ = this.audioService.getIsPlaying$();
    this.currentTime$ = this.audioService.getCurrentTime$();
    this.duration$ = this.audioService.getDuration$();
    this.volume$ = this.audioService.getVolume$();
    this.error$ = this.audioService.getError$();
    this.isLoading$ = this.audioService.getIsLoading$();
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Load audio when chapter changes
    if (changes['chapterId'] && this.chapterId && this.bibleId) {
      this.loadAudioForChapter(this.chapterId);
    }
  }

  ngOnDestroy(): void {
    // Cleanup audio on component destroy
    this.audioService.reset();
  }

  /**
   * Load audio for the current chapter
   */
  private loadAudioForChapter(chapterId: string): void {
    this.hasAudio = false;
    this.audioError = false;
    this.cdr.markForCheck();

    // First, get list of audio Bibles to find one with this chapter
    this.apiService.getAudioBibles('eng').subscribe({
      next: (response) => {
        const audioBibles = response.data;

        if (audioBibles.length > 0) {
          // Try to get audio for the first available audio Bible
          const audioBibleId = audioBibles[0].id;

          this.apiService.getAudioChapter(audioBibleId, chapterId).subscribe({
            next: (audioResponse) => {
              const audioUrl = audioResponse.data.resourceUrl;
              if (audioUrl) {
                this.hasAudio = true;
                this.audioService.loadAudio(audioUrl);
              } else {
                this.hasAudio = false;
              }
              this.cdr.markForCheck();
            },
            error: (error) => {
              console.log('No audio available for this chapter');
              this.hasAudio = false;
              this.audioError = true;
              this.cdr.markForCheck();
            }
          });
        } else {
          this.hasAudio = false;
          this.cdr.markForCheck();
        }
      },
      error: (error) => {
        console.error('Failed to load audio Bibles:', error);
        this.hasAudio = false;
        this.audioError = true;
        this.cdr.markForCheck();
      }
    });
  }

  /**
   * Toggle play/pause
   */
  togglePlayPause(): void {
    this.audioService.togglePlayPause();
  }

  /**
   * Seek to position in audio
   */
  onSeek(event: Event): void {
    const input = event.target as HTMLInputElement;
    const time = parseFloat(input.value);
    this.audioService.seek(time);
  }

  /**
   * Change volume
   */
  onVolumeChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const volume = parseFloat(input.value);
    this.audioService.setVolume(volume);
  }

  /**
   * Format time in MM:SS format
   */
  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) {
      return '0:00';
    }

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
