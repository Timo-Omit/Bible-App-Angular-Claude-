/**
 * Bible translation/version interface
 * Represents a specific Bible translation (e.g., KJV, NIV, ESV)
 */
export interface Bible {
  id: string;
  name: string;
  abbreviation?: string;
  language?: {
    id: string;
    name: string;
  };
  description?: string;
}

/**
 * Audio Bible interface
 * Represents an audio version of a Bible translation
 */
export interface AudioBible {
  id: string;
  name: string;
  abbreviation?: string;
  language?: {
    id: string;
    name: string;
  };
}
