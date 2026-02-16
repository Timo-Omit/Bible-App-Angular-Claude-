/**
 * Verse interface
 * Represents a single verse within a chapter
 */
export interface Verse {
  id: string;
  orgId?: string;
  bibleId: string;
  bookId: string;
  chapterId: string;
  reference: string;
  text: string;
}

/**
 * Verse display options
 * Query parameters for controlling how verses are rendered
 */
export interface VerseOptions {
  contentType?: 'html' | 'json' | 'text';
  includeNotes?: boolean;
  includeTitles?: boolean;
  includeChapterNumbers?: boolean;
  includeVerseNumbers?: boolean;
  includeVerseSpans?: boolean;
}
