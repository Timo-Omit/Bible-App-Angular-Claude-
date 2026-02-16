import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap, finalize, catchError } from 'rxjs/operators';

import { BibleApiService } from './bible-api.service';
import { SearchQuery, SearchResult } from '../../models';

/**
 * Search Service
 * Handles Bible text search operations and result caching
 *
 * Features:
 * - Search with fuzzy matching support
 * - Result caching
 * - Loading state management
 * - Error handling
 */
@Injectable({
  providedIn: 'root'
})
export class SearchService {

  // Private state
  private searchResults$ = new BehaviorSubject<SearchResult[]>([]);
  private isLoading$ = new BehaviorSubject<boolean>(false);
  private error$ = new BehaviorSubject<string | null>(null);
  private lastQuery$ = new BehaviorSubject<string | null>(null);

  constructor(private apiService: BibleApiService) {}

  /**
   * Search Bible text
   * @param bibleId - Bible translation ID
   * @param query - Search query object
   * @returns Observable of search results
   */
  search(bibleId: string, query: SearchQuery): Observable<SearchResult[]> {
    // Validate inputs
    if (!bibleId || !query.query.trim()) {
      this.searchResults$.next([]);
      return this.searchResults$.asObservable();
    }

    // Set loading state
    this.isLoading$.next(true);
    this.error$.next(null);
    this.lastQuery$.next(query.query);

    // Call API with fuzzy matching option
    return this.apiService.searchBible(bibleId, query.query, {
      fuzziness: query.fuzzyMatch ? 'AUTO' : '0',
      limit: 50,
      offset: 0,
      sort: 'relevance'
    }).pipe(
      map(response => response.data.verses),
      tap(results => {
        this.searchResults$.next(results);
        this.isLoading$.next(false);
      }),
      catchError(error => {
        console.error('Search failed:', error);
        this.error$.next(error.message || 'Search failed. Please try again.');
        this.isLoading$.next(false);
        this.searchResults$.next([]);
        throw error;
      }),
      finalize(() => {
        this.isLoading$.next(false);
      })
    );
  }

  /**
   * Get current search results as Observable
   */
  getResults$(): Observable<SearchResult[]> {
    return this.searchResults$.asObservable();
  }

  /**
   * Get current search results (synchronous)
   */
  getResults(): SearchResult[] {
    return this.searchResults$.value;
  }

  /**
   * Get loading state as Observable
   */
  getLoadingState$(): Observable<boolean> {
    return this.isLoading$.asObservable();
  }

  /**
   * Get loading state (synchronous)
   */
  getLoadingState(): boolean {
    return this.isLoading$.value;
  }

  /**
   * Get error state as Observable
   */
  getError$(): Observable<string | null> {
    return this.error$.asObservable();
  }

  /**
   * Get error state (synchronous)
   */
  getError(): string | null {
    return this.error$.value;
  }

  /**
   * Get last query as Observable
   */
  getLastQuery$(): Observable<string | null> {
    return this.lastQuery$.asObservable();
  }

  /**
   * Get last query (synchronous)
   */
  getLastQuery(): string | null {
    return this.lastQuery$.value;
  }

  /**
   * Clear search results
   */
  clearResults(): void {
    this.searchResults$.next([]);
    this.lastQuery$.next(null);
    this.error$.next(null);
  }

  /**
   * Clear error message
   */
  clearError(): void {
    this.error$.next(null);
  }
}
