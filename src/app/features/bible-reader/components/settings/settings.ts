import { Component, OnInit, OnDestroy, HostListener, ElementRef, Output, EventEmitter, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { ThemeService, ThemeMode } from '../../../../core/services/theme.service';
import { UserDataService } from '../../../../core/services/user-data.service';
import { UserPreferences } from '../../../../models';

/**
 * Settings Component
 * Provides a settings gear icon with dropdown for theme toggle, font size, and quick actions
 */
@Component({
  selector: 'app-settings',
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Settings implements OnInit, OnDestroy {
  @ViewChild('importInput') importInput!: ElementRef<HTMLInputElement>;

  @Output() openBookmarks = new EventEmitter<void>();
  @Output() openReadingPlans = new EventEmitter<void>();
  @Output() fontSizeChanged = new EventEmitter<number>();
  @Output() preferencesChanged = new EventEmitter<Partial<UserPreferences>>();

  isOpen: boolean = false;
  currentTheme: ThemeMode = 'light';
  fontSize: number = 100;
  bookmarkCount: number = 0;

  // Accessibility settings
  fontFamily: 'serif' | 'sans-serif' | 'dyslexia' = 'serif';
  lineSpacing: 'normal' | 'relaxed' | 'loose' = 'normal';
  highContrastMode: boolean = false;
  reduceMotion: boolean = false;
  notificationsEnabled: boolean = false;

  private destroy$ = new Subject<void>();

  constructor(
    private themeService: ThemeService,
    private userDataService: UserDataService,
    private elementRef: ElementRef,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.themeService.theme$
      .pipe(takeUntil(this.destroy$))
      .subscribe(theme => {
        this.currentTheme = theme;
        this.cdr.markForCheck();
      });

    this.userDataService.preferences$
      .pipe(takeUntil(this.destroy$))
      .subscribe(prefs => {
        this.fontSize = prefs.fontSize;
        this.fontFamily = prefs.fontFamily;
        this.lineSpacing = prefs.lineSpacing;
        this.highContrastMode = prefs.highContrastMode;
        this.reduceMotion = prefs.reduceMotion;
        this.notificationsEnabled = prefs.notificationsEnabled;
        this.applyAccessibilityClasses();
        this.cdr.markForCheck();
      });

    this.userDataService.bookmarks$
      .pipe(takeUntil(this.destroy$))
      .subscribe(bookmarks => {
        this.bookmarkCount = bookmarks.length;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Toggle the settings dropdown
   */
  toggleSettings(): void {
    this.isOpen = !this.isOpen;
  }

  /**
   * Close dropdown when clicking outside
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }

  /**
   * Close dropdown on Escape key
   */
  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.isOpen = false;
  }

  /**
   * Set theme to light mode
   */
  setLightMode(): void {
    this.themeService.setTheme('light');
  }

  /**
   * Set theme to dark mode
   */
  setDarkMode(): void {
    this.themeService.setTheme('dark');
  }

  /**
   * Toggle between themes
   */
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  /**
   * Check if dark mode is active
   */
  get isDarkMode(): boolean {
    return this.currentTheme === 'dark';
  }

  /**
   * Handle font size change
   */
  onFontSizeChange(event: Event): void {
    const value = (event.target as HTMLInputElement).valueAsNumber;
    this.fontSize = value;
    this.userDataService.updatePreferences({ fontSize: value });
    this.fontSizeChanged.emit(value);
  }

  /**
   * Increase font size
   */
  increaseFontSize(): void {
    if (this.fontSize < 150) {
      this.fontSize += 10;
      this.userDataService.updatePreferences({ fontSize: this.fontSize });
      this.fontSizeChanged.emit(this.fontSize);
    }
  }

  /**
   * Decrease font size
   */
  decreaseFontSize(): void {
    if (this.fontSize > 70) {
      this.fontSize -= 10;
      this.userDataService.updatePreferences({ fontSize: this.fontSize });
      this.fontSizeChanged.emit(this.fontSize);
    }
  }

  /**
   * Reset font size to default
   */
  resetFontSize(): void {
    this.fontSize = 100;
    this.userDataService.updatePreferences({ fontSize: 100 });
    this.fontSizeChanged.emit(100);
  }

  /**
   * Open bookmarks panel
   */
  onOpenBookmarks(): void {
    this.openBookmarks.emit();
    this.isOpen = false;
  }

  /**
   * Export user data
   */
  exportData(): void {
    const data = this.userDataService.exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bible-app-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Open reading plans panel
   */
  onOpenReadingPlans(): void {
    this.openReadingPlans.emit();
    this.isOpen = false;
  }

  /**
   * Trigger file input click for import
   */
  triggerImport(): void {
    this.importInput.nativeElement.click();
  }

  /**
   * Import user data from file
   */
  importData(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const jsonData = reader.result as string;
        const success = this.userDataService.importData(jsonData);
        if (success) {
          alert('Data imported successfully!');
        } else {
          alert('Failed to import data. Invalid format.');
        }
      } catch (error) {
        alert('Failed to read file. Please ensure it is a valid JSON file.');
      }
      // Reset input so the same file can be imported again if needed
      input.value = '';
    };
    reader.readAsText(file);
    this.isOpen = false;
  }

  // ============ ACCESSIBILITY SETTINGS ============

  /**
   * Change font family
   */
  setFontFamily(family: 'serif' | 'sans-serif' | 'dyslexia'): void {
    this.fontFamily = family;
    this.userDataService.updatePreferences({ fontFamily: family });
    this.applyAccessibilityClasses();
    this.preferencesChanged.emit({ fontFamily: family });
  }

  /**
   * Change line spacing
   */
  setLineSpacing(spacing: 'normal' | 'relaxed' | 'loose'): void {
    this.lineSpacing = spacing;
    this.userDataService.updatePreferences({ lineSpacing: spacing });
    this.applyAccessibilityClasses();
    this.preferencesChanged.emit({ lineSpacing: spacing });
  }

  /**
   * Toggle high contrast mode
   */
  toggleHighContrast(): void {
    this.highContrastMode = !this.highContrastMode;
    this.userDataService.updatePreferences({ highContrastMode: this.highContrastMode });
    this.applyAccessibilityClasses();
    this.preferencesChanged.emit({ highContrastMode: this.highContrastMode });
  }

  /**
   * Toggle reduce motion
   */
  toggleReduceMotion(): void {
    this.reduceMotion = !this.reduceMotion;
    this.userDataService.updatePreferences({ reduceMotion: this.reduceMotion });
    this.applyAccessibilityClasses();
    this.preferencesChanged.emit({ reduceMotion: this.reduceMotion });
  }

  /**
   * Toggle notifications
   */
  async toggleNotifications(): Promise<void> {
    if (!this.notificationsEnabled) {
      const granted = await this.userDataService.requestNotificationPermission();
      if (granted) {
        this.notificationsEnabled = true;
        this.userDataService.updatePreferences({ notificationsEnabled: true });
      }
    } else {
      this.notificationsEnabled = false;
      this.userDataService.updatePreferences({ notificationsEnabled: false });
    }
    this.cdr.markForCheck();
  }

  /**
   * Apply accessibility CSS classes to body
   */
  private applyAccessibilityClasses(): void {
    const body = document.body;

    // Font family classes
    body.classList.remove('font-serif', 'font-sans-serif', 'font-dyslexia');
    body.classList.add(`font-${this.fontFamily}`);

    // Line spacing classes
    body.classList.remove('line-spacing-normal', 'line-spacing-relaxed', 'line-spacing-loose');
    body.classList.add(`line-spacing-${this.lineSpacing}`);

    // High contrast
    body.classList.toggle('high-contrast', this.highContrastMode);

    // Reduce motion
    body.classList.toggle('reduce-motion', this.reduceMotion);
  }
}
