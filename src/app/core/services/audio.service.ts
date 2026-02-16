import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval, Subscription } from 'rxjs';

/**
 * Audio Service
 * Encapsulates HTML5 Audio API for Bible chapter audio playback
 *
 * Features:
 * - Audio loading and playback control
 * - Reactive state updates (play/pause, time, duration)
 * - Progress tracking with RxJS interval
 * - Volume control
 * - Error handling
 */
@Injectable({
  providedIn: 'root'
})
export class AudioService {

  // Private state
  private audioElement: HTMLAudioElement | null = null;
  private progressSubscription: Subscription | null = null;

  // BehaviorSubjects for reactive state
  private isPlaying$ = new BehaviorSubject<boolean>(false);
  private currentTime$ = new BehaviorSubject<number>(0);
  private duration$ = new BehaviorSubject<number>(0);
  private volume$ = new BehaviorSubject<number>(1.0);
  private error$ = new BehaviorSubject<string | null>(null);
  private isLoading$ = new BehaviorSubject<boolean>(false);

  constructor() {}

  /**
   * Load audio from URL
   * @param url - Audio file URL (MP3)
   */
  loadAudio(url: string): void {
    // Clean up existing audio
    this.reset();

    this.isLoading$.next(true);
    this.error$.next(null);

    // Create new audio element
    this.audioElement = new Audio(url);
    this.audioElement.preload = 'metadata';

    // Set up event listeners
    this.audioElement.addEventListener('loadedmetadata', () => {
      if (this.audioElement) {
        this.duration$.next(this.audioElement.duration);
        this.isLoading$.next(false);
      }
    });

    this.audioElement.addEventListener('error', (e) => {
      console.error('Audio loading error:', e);
      this.error$.next('Failed to load audio. The audio file may be unavailable.');
      this.isLoading$.next(false);
    });

    this.audioElement.addEventListener('ended', () => {
      this.isPlaying$.next(false);
      this.stopProgressTracking();
    });

    this.audioElement.addEventListener('pause', () => {
      this.isPlaying$.next(false);
      this.stopProgressTracking();
    });

    this.audioElement.addEventListener('play', () => {
      this.isPlaying$.next(true);
      this.startProgressTracking();
    });

    // Set volume from state
    this.audioElement.volume = this.volume$.value;
  }

  /**
   * Play audio
   */
  play(): void {
    if (this.audioElement) {
      this.audioElement.play().catch(error => {
        console.error('Playback error:', error);
        this.error$.next('Failed to play audio. Please try again.');
      });
    }
  }

  /**
   * Pause audio
   */
  pause(): void {
    if (this.audioElement) {
      this.audioElement.pause();
    }
  }

  /**
   * Toggle play/pause
   */
  togglePlayPause(): void {
    if (this.isPlaying$.value) {
      this.pause();
    } else {
      this.play();
    }
  }

  /**
   * Seek to specific time
   * @param time - Time in seconds
   */
  seek(time: number): void {
    if (this.audioElement) {
      this.audioElement.currentTime = time;
      this.currentTime$.next(time);
    }
  }

  /**
   * Set volume
   * @param volume - Volume level (0.0 to 1.0)
   */
  setVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    this.volume$.next(clampedVolume);

    if (this.audioElement) {
      this.audioElement.volume = clampedVolume;
    }
  }

  /**
   * Reset audio (stop playback and clear state)
   */
  reset(): void {
    this.stopProgressTracking();

    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.src = '';
      this.audioElement = null;
    }

    this.isPlaying$.next(false);
    this.currentTime$.next(0);
    this.duration$.next(0);
    this.error$.next(null);
    this.isLoading$.next(false);
  }

  /**
   * Start tracking playback progress
   */
  private startProgressTracking(): void {
    this.stopProgressTracking();

    this.progressSubscription = interval(100).subscribe(() => {
      if (this.audioElement && !this.audioElement.paused) {
        this.currentTime$.next(this.audioElement.currentTime);
      }
    });
  }

  /**
   * Stop tracking playback progress
   */
  private stopProgressTracking(): void {
    if (this.progressSubscription) {
      this.progressSubscription.unsubscribe();
      this.progressSubscription = null;
    }
  }

  // ==================== OBSERVABLES ====================

  getIsPlaying$(): Observable<boolean> {
    return this.isPlaying$.asObservable();
  }

  getCurrentTime$(): Observable<number> {
    return this.currentTime$.asObservable();
  }

  getDuration$(): Observable<number> {
    return this.duration$.asObservable();
  }

  getVolume$(): Observable<number> {
    return this.volume$.asObservable();
  }

  getError$(): Observable<string | null> {
    return this.error$.asObservable();
  }

  getIsLoading$(): Observable<boolean> {
    return this.isLoading$.asObservable();
  }

  // ==================== SYNCHRONOUS GETTERS ====================

  getIsPlaying(): boolean {
    return this.isPlaying$.value;
  }

  getCurrentTime(): number {
    return this.currentTime$.value;
  }

  getDuration(): number {
    return this.duration$.value;
  }

  getVolume(): number {
    return this.volume$.value;
  }

  getError(): string | null {
    return this.error$.value;
  }

  getIsLoading(): boolean {
    return this.isLoading$.value;
  }

  /**
   * Cleanup on service destroy
   */
  ngOnDestroy(): void {
    this.reset();
  }
}
