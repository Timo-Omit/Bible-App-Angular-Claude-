/**
 * Search query interface
 * Parameters for Bible text search
 */
export interface SearchQuery {
  query: string;
  fuzzyMatch?: boolean;
  filterBySelection?: boolean;
}

/**
 * Search result interface
 * Single verse result from a search query
 */
export interface SearchResult {
  id: string;
  orgId?: string;
  bibleId: string;
  bookId: string;
  chapterId: string;
  reference: string;
  text: string;
}

/**
 * Search data response
 * Complete search results from API
 */
export interface SearchData {
  query: string;
  limit: number;
  offset: number;
  total: number;
  verseCount: number;
  verses: SearchResult[];
}

/**
 * Search options for API call
 * Additional parameters for search endpoint
 */
export interface SearchOptions {
  fuzziness?: 'AUTO' | '0' | '1' | '2';
  limit?: number;
  offset?: number;
  sort?: 'relevance' | 'canonical';
}
