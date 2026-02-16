/**
 * Generic API response wrapper
 * All scripture.api.bible endpoints return data wrapped in this structure
 */
export interface ApiResponse<T> {
  data: T;
}
