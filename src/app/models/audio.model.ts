/**
 * Audio chapter interface
 * Contains URL and metadata for audio playback
 */
export interface AudioChapter {
  id: string;
  bibleId: string;
  chapterId: string;
  resourceUrl: string; // MP3 URL (expires after period)
  expiresAt?: number;
  reference?: string;
}

/**
 * Audio player state
 * Represents current state of audio playback
 */
export interface AudioState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  error: string | null;
}
