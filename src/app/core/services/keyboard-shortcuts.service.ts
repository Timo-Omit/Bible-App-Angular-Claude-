import { Injectable, NgZone } from '@angular/core';
import { Subject, Observable } from 'rxjs';

/**
 * Keyboard shortcuts for the Bible app
 */
export interface KeyboardShortcut {
  key: string;
  action: string;
  description: string;
}

export const SHORTCUTS: KeyboardShortcut[] = [
  { key: 'ArrowLeft', action: 'prevChapter', description: 'Previous chapter' },
  { key: 'ArrowRight', action: 'nextChapter', description: 'Next chapter' },
  { key: 'ArrowUp', action: 'scrollUp', description: 'Scroll up' },
  { key: 'ArrowDown', action: 'scrollDown', description: 'Scroll down' },
  { key: 'b', action: 'toggleBookmarks', description: 'Open bookmarks' },
  { key: 'h', action: 'toggleHighlight', description: 'Highlight selected verse' },
  { key: 's', action: 'focusSearch', description: 'Focus search bar' },
  { key: 'Escape', action: 'closeModal', description: 'Close modal/panel' },
  { key: '?', action: 'showHelp', description: 'Show keyboard shortcuts' },
  { key: 't', action: 'toggleTheme', description: 'Toggle Lumos/Nox' },
  { key: 'Home', action: 'goToStart', description: 'Go to start of chapter' },
  { key: 'End', action: 'goToEnd', description: 'Go to end of chapter' },
  { key: '+', action: 'increaseFontSize', description: 'Increase font size' },
  { key: '=', action: 'increaseFontSize', description: 'Increase font size' },
  { key: '-', action: 'decreaseFontSize', description: 'Decrease font size' },
  { key: '0', action: 'resetFontSize', description: 'Reset font size' },
];

@Injectable({
  providedIn: 'root',
})
export class KeyboardShortcutsService {
  private actionSubject = new Subject<string>();
  action$ = this.actionSubject.asObservable();

  private enabled = true;
  private helpVisible = false;
  private helpVisibleSubject = new Subject<boolean>();
  helpVisible$ = this.helpVisibleSubject.asObservable();

  constructor(private ngZone: NgZone) {
    this.initKeyboardListener();
  }

  private initKeyboardListener(): void {
    // Run outside Angular zone for better performance
    this.ngZone.runOutsideAngular(() => {
      document.addEventListener('keydown', (event: KeyboardEvent) => {
        if (!this.enabled) return;

        // Ignore if user is typing in an input field
        const target = event.target as HTMLElement;
        if (
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable
        ) {
          // Only allow Escape in input fields
          if (event.key !== 'Escape') return;
        }

        const shortcut = SHORTCUTS.find((s) => s.key === event.key);
        if (shortcut) {
          event.preventDefault();
          this.ngZone.run(() => {
            this.actionSubject.next(shortcut.action);
          });
        }
      });
    });
  }

  enable(): void {
    this.enabled = true;
  }

  disable(): void {
    this.enabled = false;
  }

  getShortcuts(): KeyboardShortcut[] {
    return SHORTCUTS;
  }

  toggleHelp(): void {
    this.helpVisible = !this.helpVisible;
    this.helpVisibleSubject.next(this.helpVisible);
  }

  showHelp(): void {
    this.helpVisible = true;
    this.helpVisibleSubject.next(true);
  }

  hideHelp(): void {
    this.helpVisible = false;
    this.helpVisibleSubject.next(false);
  }
}
