import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, timer } from 'rxjs';
import { catchError, retry, mergeMap } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  Bible,
  AudioBible,
  Book,
  Chapter,
  ChapterData,
  VerseOptions,
  SearchData,
  SearchOptions,
  AudioChapter
} from '../../models';

/**
 * Bible API Service
 * Handles all HTTP communication with scripture.api.bible
 *
 * This service provides methods for:
 * - Fetching Bible translations
 * - Loading books and chapters
 * - Retrieving verse content
 * - Searching Bible text
 * - Loading audio Bible chapters
 *
 * All methods return RxJS Observables for reactive programming
 */
@Injectable({
  providedIn: 'root'
})
export class BibleApiService {

  private readonly apiBaseUrl = environment.apiBaseUrl;
  private readonly apiKey = environment.apiKey;

  /** Maximum number of retry attempts for failed requests */
  private readonly maxRetries = 3;

  /** Base delay in milliseconds for exponential backoff */
  private readonly baseDelay = 1000;

  constructor(private http: HttpClient) {}

  /**
   * Retry strategy with exponential backoff
   * Retries on 5xx errors and network errors, not on 4xx client errors
   */
  private retryWithBackoff<T>() {
    return (source: Observable<T>): Observable<T> => {
      return source.pipe(
        retry({
          count: this.maxRetries,
          delay: (error: HttpErrorResponse, retryCount: number) => {
            // Don't retry on client errors (4xx) except 429 (rate limit)
            if (error.status >= 400 && error.status < 500 && error.status !== 429) {
              return throwError(() => error);
            }

            // Calculate exponential backoff delay: baseDelay * 2^retryCount
            const delay = this.baseDelay * Math.pow(2, retryCount - 1);
            console.log(`Retrying request (attempt ${retryCount}/${this.maxRetries}) after ${delay}ms`);
            return timer(delay);
          }
        })
      );
    };
  }

  /**
   * Get list of available Bible translations
   * @param language - Language code (default: 'eng')
   * @returns Observable of Bible array
   */
  getBibles(language: string = 'eng'): Observable<ApiResponse<Bible[]>> {
    return this.http.get<ApiResponse<Bible[]>>(
      `${this.apiBaseUrl}/bibles?language=${language}`,
      { headers: { 'api-key': this.apiKey } }
    ).pipe(
      this.retryWithBackoff(),
      catchError(this.handleError('getBibles'))
    );
  }

  /**
   * Get list of books for a specific Bible translation
   * @param bibleId - Bible translation ID (e.g., 'KJV', 'NIV')
   * @returns Observable of Book array
   */
  getBooks(bibleId: string): Observable<ApiResponse<Book[]>> {
    return this.http.get<ApiResponse<Book[]>>(
      `${this.apiBaseUrl}/bibles/${bibleId}/books`,
      { headers: { 'api-key': this.apiKey } }
    ).pipe(
      this.retryWithBackoff(),
      catchError(this.handleError('getBooks'))
    );
  }

  /**
   * Get list of chapters for a specific book
   * @param bibleId - Bible translation ID
   * @param bookId - Book ID (e.g., 'GEN', 'MAT')
   * @returns Observable of Chapter array
   */
  getChapters(bibleId: string, bookId: string): Observable<ApiResponse<Chapter[]>> {
    return this.http.get<ApiResponse<Chapter[]>>(
      `${this.apiBaseUrl}/bibles/${bibleId}/books/${bookId}/chapters`,
      { headers: { 'api-key': this.apiKey } }
    ).pipe(
      this.retryWithBackoff(),
      catchError(this.handleError('getChapters'))
    );
  }

  /**
   * Get chapter content with verses
   * @param bibleId - Bible translation ID
   * @param chapterId - Chapter ID (e.g., 'GEN.1')
   * @param options - Verse display options
   * @returns Observable of ChapterData with HTML content
   */
  getChapterVerses(
    bibleId: string,
    chapterId: string,
    options?: VerseOptions
  ): Observable<ApiResponse<ChapterData>> {
    // Build query parameters
    let params = new HttpParams()
      .set('content-type', options?.contentType || 'html')
      .set('include-notes', String(options?.includeNotes ?? false))
      .set('include-titles', String(options?.includeTitles ?? true))
      .set('include-chapter-numbers', String(options?.includeChapterNumbers ?? false))
      .set('include-verse-numbers', String(options?.includeVerseNumbers ?? true))
      .set('include-verse-spans', String(options?.includeVerseSpans ?? false));

    return this.http.get<ApiResponse<ChapterData>>(
      `${this.apiBaseUrl}/bibles/${bibleId}/chapters/${chapterId}`,
      {
        headers: { 'api-key': this.apiKey },
        params
      }
    ).pipe(
      this.retryWithBackoff(),
      catchError(this.handleError('getChapterVerses'))
    );
  }

  /**
   * Get a specific verse's text
   * @param bibleId - Bible translation ID
   * @param verseId - Verse ID (e.g., 'GEN.1.1')
   * @returns Observable of verse content
   */
  getVerseText(
    bibleId: string,
    verseId: string
  ): Observable<ApiResponse<ChapterData>> {
    const params = new HttpParams()
      .set('content-type', 'text')
      .set('include-notes', 'false')
      .set('include-titles', 'false')
      .set('include-chapter-numbers', 'false')
      .set('include-verse-numbers', 'false')
      .set('include-verse-spans', 'false');

    return this.http.get<ApiResponse<ChapterData>>(
      `${this.apiBaseUrl}/bibles/${bibleId}/verses/${verseId}`,
      {
        headers: { 'api-key': this.apiKey },
        params
      }
    ).pipe(
      this.retryWithBackoff(),
      catchError(this.handleError('getVerseText'))
    );
  }

  /**
   * Search Bible text
   * @param bibleId - Bible translation ID
   * @param query - Search query text
   * @param options - Search options (fuzziness, limit, etc.)
   * @returns Observable of SearchData with results
   */
  searchBible(
    bibleId: string,
    query: string,
    options?: SearchOptions
  ): Observable<ApiResponse<SearchData>> {
    // Build query parameters
    let params = new HttpParams()
      .set('query', query)
      .set('limit', String(options?.limit ?? 20))
      .set('offset', String(options?.offset ?? 0))
      .set('sort', options?.sort ?? 'relevance');

    if (options?.fuzziness) {
      params = params.set('fuzziness', options.fuzziness);
    }

    return this.http.get<ApiResponse<SearchData>>(
      `${this.apiBaseUrl}/bibles/${bibleId}/search`,
      {
        headers: { 'api-key': this.apiKey },
        params
      }
    ).pipe(
      this.retryWithBackoff(),
      catchError(this.handleError('searchBible'))
    );
  }

  /**
   * Get list of available audio Bibles
   * @param language - Language code (default: 'eng')
   * @returns Observable of AudioBible array
   */
  getAudioBibles(language: string = 'eng'): Observable<ApiResponse<AudioBible[]>> {
    return this.http.get<ApiResponse<AudioBible[]>>(
      `${this.apiBaseUrl}/audio-bibles?language=${language}`,
      { headers: { 'api-key': this.apiKey } }
    ).pipe(
      this.retryWithBackoff(),
      catchError(this.handleError('getAudioBibles'))
    );
  }

  /**
   * Get audio chapter URL
   * @param audioBibleId - Audio Bible ID
   * @param chapterId - Chapter ID (e.g., 'GEN.1')
   * @returns Observable of AudioChapter with resource URL
   */
  getAudioChapter(
    audioBibleId: string,
    chapterId: string
  ): Observable<ApiResponse<AudioChapter>> {
    return this.http.get<ApiResponse<AudioChapter>>(
      `${this.apiBaseUrl}/audio-bibles/${audioBibleId}/chapters/${chapterId}`,
      { headers: { 'api-key': this.apiKey } }
    ).pipe(
      this.retryWithBackoff(),
      catchError(this.handleError('getAudioChapter'))
    );
  }

  /**
   * Error handler
   * Logs error and returns user-friendly error observable
   */
  private handleError(operation: string) {
    return (error: HttpErrorResponse): Observable<never> => {
      console.error(`${operation} failed:`, error);

      // User-friendly error messages
      let errorMessage = 'An error occurred while fetching Bible data.';

      if (error.status === 0) {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error.status === 401 || error.status === 403) {
        errorMessage = 'Authentication error. API key may be invalid.';
      } else if (error.status === 404) {
        errorMessage = 'Requested resource not found.';
      } else if (error.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      }

      return throwError(() => new Error(errorMessage));
    };
  }
}
