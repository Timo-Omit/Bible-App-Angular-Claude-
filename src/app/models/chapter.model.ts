/**
 * Chapter interface
 * Represents a chapter within a book (e.g., Genesis 1, John 3)
 */
export interface Chapter {
  id: string;
  bibleId: string;
  bookId: string;
  number: string;
  reference?: string;
}

/**
 * Chapter data with full content
 * Contains the HTML content of all verses in a chapter
 */
export interface ChapterData {
  id: string;
  bibleId: string;
  bookId: string;
  number: string;
  content: string; // HTML from API
  reference?: string;
  copyright?: string;
}
