import { Component, OnInit, OnDestroy, Output, EventEmitter, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import {
  KeyboardShortcutsService,
  KeyboardShortcut,
  SHORTCUTS,
} from '../../../../core/services/keyboard-shortcuts.service';

@Component({
  selector: 'app-keyboard-help',
  imports: [CommonModule],
  templateUrl: './keyboard-help.html',
  styleUrl: './keyboard-help.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KeyboardHelp implements OnInit, OnDestroy {
  @Output() closed = new EventEmitter<void>();

  isVisible = true;
  shortcuts: KeyboardShortcut[] = SHORTCUTS;

  private destroy$ = new Subject<void>();

  constructor(
    private keyboardService: KeyboardShortcutsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.keyboardService.helpVisible$
      .pipe(takeUntil(this.destroy$))
      .subscribe((visible) => {
        this.isVisible = visible;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onClose(): void {
    this.keyboardService.hideHelp();
    this.closed.emit();
  }

  getKeyDisplay(key: string): string {
    const displays: Record<string, string> = {
      ArrowLeft: '←',
      ArrowRight: '→',
      ArrowUp: '↑',
      ArrowDown: '↓',
      Escape: 'Esc',
      Home: 'Home',
      End: 'End',
    };
    return displays[key] || key.toUpperCase();
  }
}
