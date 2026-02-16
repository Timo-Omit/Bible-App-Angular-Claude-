import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type ThemeMode = 'light' | 'dark';
export type ReadingMode = 'normal' | 'sepia' | 'night';

/**
 * Theme Service
 * Manages application theme (light/dark mode) and reading modes
 * Persists preference to localStorage
 */
@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'sacred-scrolls-theme';
  private readonly READING_MODE_KEY = 'sacred-scrolls-reading-mode';
  private renderer: Renderer2;

  private themeSubject = new BehaviorSubject<ThemeMode>(this.getInitialTheme());
  public theme$: Observable<ThemeMode> = this.themeSubject.asObservable();

  private readingModeSubject = new BehaviorSubject<ReadingMode>(this.getInitialReadingMode());
  public readingMode$: Observable<ReadingMode> = this.readingModeSubject.asObservable();

  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
    this.applyTheme(this.themeSubject.value);
    this.applyReadingMode(this.readingModeSubject.value);
  }

  /**
   * Get the initial theme from localStorage or system preference
   */
  private getInitialTheme(): ThemeMode {
    // Check localStorage first
    const savedTheme = localStorage.getItem(this.THEME_KEY) as ThemeMode;
    if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
      return savedTheme;
    }

    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }

    return 'light';
  }

  /**
   * Get current theme
   */
  getCurrentTheme(): ThemeMode {
    return this.themeSubject.value;
  }

  /**
   * Set theme and persist to localStorage
   */
  setTheme(theme: ThemeMode): void {
    this.themeSubject.next(theme);
    localStorage.setItem(this.THEME_KEY, theme);
    this.applyTheme(theme);
  }

  /**
   * Toggle between light and dark mode
   */
  toggleTheme(): void {
    const newTheme = this.themeSubject.value === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  /**
   * Apply theme to the document
   */
  private applyTheme(theme: ThemeMode): void {
    const body = document.body;

    if (theme === 'dark') {
      this.renderer.addClass(body, 'dark-mode');
      this.renderer.removeClass(body, 'light-mode');
    } else {
      this.renderer.addClass(body, 'light-mode');
      this.renderer.removeClass(body, 'dark-mode');
    }
  }

  /**
   * Check if current theme is dark mode
   */
  isDarkMode(): boolean {
    return this.themeSubject.value === 'dark';
  }

  // ============ READING MODE ============

  /**
   * Get initial reading mode from localStorage
   */
  private getInitialReadingMode(): ReadingMode {
    const savedMode = localStorage.getItem(this.READING_MODE_KEY) as ReadingMode;
    if (savedMode && ['normal', 'sepia', 'night'].includes(savedMode)) {
      return savedMode;
    }
    return 'normal';
  }

  /**
   * Get current reading mode
   */
  getCurrentReadingMode(): ReadingMode {
    return this.readingModeSubject.value;
  }

  /**
   * Set reading mode
   */
  setReadingMode(mode: ReadingMode): void {
    this.readingModeSubject.next(mode);
    localStorage.setItem(this.READING_MODE_KEY, mode);
    this.applyReadingMode(mode);
  }

  /**
   * Apply reading mode to document
   */
  private applyReadingMode(mode: ReadingMode): void {
    const body = document.body;

    // Remove all reading mode classes
    this.renderer.removeClass(body, 'reading-mode-normal');
    this.renderer.removeClass(body, 'reading-mode-sepia');
    this.renderer.removeClass(body, 'reading-mode-night');

    // Apply new mode
    this.renderer.addClass(body, `reading-mode-${mode}`);
  }
}
