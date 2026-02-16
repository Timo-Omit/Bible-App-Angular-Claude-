/**
 * User Data Models
 * Interfaces for personal Bible study features:
 * bookmarks, highlights, notes, and reading history
 */

/**
 * Bookmark Collection/Folder - organize bookmarks into groups
 */
export interface BookmarkCollection {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: number;
}

export const DEFAULT_COLLECTIONS: Omit<BookmarkCollection, 'id' | 'createdAt'>[] = [
  { name: 'Favorites', color: '#ffd700', icon: '★' },
  { name: 'Comfort', color: '#90caf9', icon: '💙' },
  { name: 'Promises', color: '#a5d6a7', icon: '🌟' },
  { name: 'Prayer', color: '#f48fb1', icon: '🙏' },
  { name: 'Study', color: '#ffcc80', icon: '📖' },
];

/**
 * Bookmark - saves a verse reference for quick access
 */
export interface Bookmark {
  id: string;
  bibleId: string;
  bookId: string;
  chapterId: string;
  verseId?: string;
  reference: string;
  text?: string;
  createdAt: number;
  collectionId?: string; // Optional folder/collection
}

/**
 * Highlight - color-coded verse marking
 */
export interface Highlight {
  id: string;
  bibleId: string;
  chapterId: string;
  verseId: string;
  color: HighlightColor;
  reference: string;
  createdAt: number;
}

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink' | 'orange';

export const HIGHLIGHT_COLORS: { name: HighlightColor; hex: string; label: string }[] = [
  { name: 'yellow', hex: '#fff59d', label: 'Yellow' },
  { name: 'green', hex: '#a5d6a7', label: 'Green' },
  { name: 'blue', hex: '#90caf9', label: 'Blue' },
  { name: 'pink', hex: '#f48fb1', label: 'Pink' },
  { name: 'orange', hex: '#ffcc80', label: 'Orange' },
];

/**
 * Note - personal annotations on verses
 */
export interface Note {
  id: string;
  bibleId: string;
  chapterId: string;
  verseId?: string;
  reference: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * Reading History Entry
 */
export interface ReadingHistoryEntry {
  id: string;
  bibleId: string;
  bibleName: string;
  bookId: string;
  bookName: string;
  chapterId: string;
  chapterNumber: string;
  reference: string;
  timestamp: number;
}

/**
 * Verse of the Day
 */
export interface VerseOfTheDay {
  bibleId: string;
  verseId: string;
  reference: string;
  text: string;
  date: string; // YYYY-MM-DD format
}

/**
 * Reading Plan - guided Bible reading schedules
 */
export interface ReadingPlan {
  id: string;
  name: string;
  description: string;
  totalDays: number;
  readings: ReadingPlanDay[];
}

export interface ReadingPlanDay {
  day: number;
  passages: string[]; // Array of chapter IDs like "GEN.1", "PSA.1"
  completed: boolean;
  completedAt?: number;
}

export interface UserReadingPlan {
  id: string;
  planId: string;
  planName: string;
  startDate: number;
  currentDay: number;
  completedDays: number[];
}

/**
 * Search History Entry
 */
export interface SearchHistoryEntry {
  query: string;
  timestamp: number;
  resultsCount: number;
}

/**
 * User Preferences (extends theme settings)
 */
export interface UserPreferences {
  fontSize: number; // percentage (100 = default)
  fontFamily: 'serif' | 'sans-serif' | 'dyslexia';
  lineSpacing: 'normal' | 'relaxed' | 'loose'; // Line height control
  showVerseNumbers: boolean;
  continuousScrolling: boolean;
  autoPlayAudio: boolean;
  readingMode: 'normal' | 'sepia' | 'night';
  highContrastMode: boolean; // Accessibility high contrast
  reduceMotion: boolean; // Reduce animations for accessibility
  notificationsEnabled: boolean; // Daily verse notifications
}

/**
 * Cross-reference data for verses
 */
export interface CrossReference {
  sourceVerseId: string;
  targetVerseId: string;
  targetReference: string;
  relationship: 'quote' | 'parallel' | 'thematic' | 'prophecy';
}

/**
 * Reading Progress - tracks Bible completion
 */
export interface ReadingProgress {
  bibleId: string;
  chaptersRead: string[]; // Array of chapter IDs that have been read
  totalChapters: number; // Total chapters in this Bible
  lastUpdated: number;
}

/**
 * Curated list of inspirational verses for "Verse of the Day"
 * These are well-known, encouraging Bible verses
 */
export const VOTD_VERSES = [
  { ref: 'JHN.3.16', text: 'John 3:16' },
  { ref: 'PSA.23.1', text: 'Psalm 23:1' },
  { ref: 'PHP.4.13', text: 'Philippians 4:13' },
  { ref: 'ROM.8.28', text: 'Romans 8:28' },
  { ref: 'JER.29.11', text: 'Jeremiah 29:11' },
  { ref: 'PRO.3.5', text: 'Proverbs 3:5' },
  { ref: 'ISA.40.31', text: 'Isaiah 40:31' },
  { ref: 'PSA.46.1', text: 'Psalm 46:1' },
  { ref: 'MAT.11.28', text: 'Matthew 11:28' },
  { ref: 'JOS.1.9', text: 'Joshua 1:9' },
  { ref: 'ROM.12.2', text: 'Romans 12:2' },
  { ref: 'HEB.11.1', text: 'Hebrews 11:1' },
  { ref: 'PSA.119.105', text: 'Psalm 119:105' },
  { ref: 'GAL.5.22', text: 'Galatians 5:22' },
  { ref: '2CO.5.17', text: '2 Corinthians 5:17' },
  { ref: 'EPH.2.8', text: 'Ephesians 2:8' },
  { ref: 'PSA.27.1', text: 'Psalm 27:1' },
  { ref: 'ISA.41.10', text: 'Isaiah 41:10' },
  { ref: 'MAT.6.33', text: 'Matthew 6:33' },
  { ref: '1CO.13.4', text: '1 Corinthians 13:4' },
  { ref: 'DEU.31.6', text: 'Deuteronomy 31:6' },
  { ref: 'PSA.37.4', text: 'Psalm 37:4' },
  { ref: 'COL.3.23', text: 'Colossians 3:23' },
  { ref: '1PE.5.7', text: '1 Peter 5:7' },
  { ref: 'PRO.16.3', text: 'Proverbs 16:3' },
  { ref: 'PSA.34.8', text: 'Psalm 34:8' },
  { ref: 'LAM.3.22', text: 'Lamentations 3:22' },
  { ref: 'MIC.6.8', text: 'Micah 6:8' },
  { ref: 'NAH.1.7', text: 'Nahum 1:7' },
  { ref: 'ZEP.3.17', text: 'Zephaniah 3:17' },
];
