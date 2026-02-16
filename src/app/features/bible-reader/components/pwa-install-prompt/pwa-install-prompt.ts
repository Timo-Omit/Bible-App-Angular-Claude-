import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * PWA Install Prompt Component
 * Shows a dismissable banner prompting users to install the app.
 * Uses the beforeinstallprompt event to trigger native install dialog.
 */
@Component({
  selector: 'app-pwa-install-prompt',
  imports: [CommonModule],
  templateUrl: './pwa-install-prompt.html',
  styleUrl: './pwa-install-prompt.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PwaInstallPrompt implements OnInit, OnDestroy {
  showPrompt = false;
  private deferredPrompt: any = null;
  private readonly DISMISSED_KEY = 'bible_app_pwa_dismissed';
  private boundHandler: ((e: Event) => void) | null = null;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // Don't show if already dismissed or already installed
    if (this.isDismissed() || this.isStandalone()) {
      return;
    }

    this.boundHandler = (e: Event) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.showPrompt = true;
      this.cdr.markForCheck();
    };

    window.addEventListener('beforeinstallprompt', this.boundHandler);

    // Hide prompt if app gets installed
    window.addEventListener('appinstalled', () => {
      this.showPrompt = false;
      this.deferredPrompt = null;
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    if (this.boundHandler) {
      window.removeEventListener('beforeinstallprompt', this.boundHandler);
    }
  }

  async installApp(): Promise<void> {
    if (!this.deferredPrompt) return;

    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      this.showPrompt = false;
    }

    this.deferredPrompt = null;
    this.cdr.markForCheck();
  }

  dismissPrompt(): void {
    this.showPrompt = false;
    localStorage.setItem(this.DISMISSED_KEY, Date.now().toString());
    this.cdr.markForCheck();
  }

  private isDismissed(): boolean {
    const dismissed = localStorage.getItem(this.DISMISSED_KEY);
    if (!dismissed) return false;
    // Allow re-prompting after 30 days
    const dismissedAt = parseInt(dismissed, 10);
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    return Date.now() - dismissedAt < thirtyDays;
  }

  private isStandalone(): boolean {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true
    );
  }
}
