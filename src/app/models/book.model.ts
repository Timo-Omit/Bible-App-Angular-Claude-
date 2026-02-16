/**
 * Book interface
 * Represents a book of the Bible (e.g., Genesis, Matthew, Revelation)
 */
export interface Book {
  id: string;
  bibleId: string;
  abbreviation?: string;
  name: string;
  nameLong?: string;
}
