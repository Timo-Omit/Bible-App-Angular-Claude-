import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Modal types available in the application
 */
export type ModalType =
  | 'search'
  | 'keyboardHelp'
  | 'readingPlans'
  | 'shareCard'
  | 'verseComparison'
  | 'bookmarks';

/**
 * Modal data for specific modal types
 */
export interface ShareCardData {
  verseId: string;
  reference: string;
  text: string;
}

export interface VerseComparisonData {
  verseId: string;
  reference: string;
}

export interface ModalState {
  activeModal: ModalType | null;
  shareCardData: ShareCardData | null;
  verseComparisonData: VerseComparisonData | null;
}

/**
 * Modal Service
 * Centralized management of modal visibility states across the application
 *
 * Benefits:
 * - Single source of truth for modal states
 * - Prevents multiple modals from being open simultaneously
 * - Simplifies modal management in components
 * - Supports modal-specific data passing
 */
@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private readonly initialState: ModalState = {
    activeModal: null,
    shareCardData: null,
    verseComparisonData: null
  };

  private state$ = new BehaviorSubject<ModalState>(this.initialState);

  /**
   * Observable of the current modal state
   */
  getState$(): Observable<ModalState> {
    return this.state$.asObservable();
  }

  /**
   * Get current active modal
   */
  getActiveModal$(): Observable<ModalType | null> {
    return new BehaviorSubject(this.state$.value.activeModal).asObservable();
  }

  /**
   * Check if a specific modal is open
   */
  isModalOpen(modalType: ModalType): boolean {
    return this.state$.value.activeModal === modalType;
  }

  /**
   * Check if any modal is currently open
   */
  isAnyModalOpen(): boolean {
    return this.state$.value.activeModal !== null;
  }

  /**
   * Open a modal (closes any currently open modal first)
   */
  openModal(modalType: ModalType): void {
    this.state$.next({
      ...this.state$.value,
      activeModal: modalType
    });
  }

  /**
   * Open the share card modal with data
   */
  openShareCard(data: ShareCardData): void {
    this.state$.next({
      ...this.state$.value,
      activeModal: 'shareCard',
      shareCardData: data
    });
  }

  /**
   * Open the verse comparison modal with data
   */
  openVerseComparison(data: VerseComparisonData): void {
    this.state$.next({
      ...this.state$.value,
      activeModal: 'verseComparison',
      verseComparisonData: data
    });
  }

  /**
   * Close the currently active modal
   */
  closeModal(): void {
    this.state$.next(this.initialState);
  }

  /**
   * Close a specific modal (only if it's the active one)
   */
  closeModalIfActive(modalType: ModalType): void {
    if (this.state$.value.activeModal === modalType) {
      this.closeModal();
    }
  }

  /**
   * Get share card data
   */
  getShareCardData(): ShareCardData | null {
    return this.state$.value.shareCardData;
  }

  /**
   * Get verse comparison data
   */
  getVerseComparisonData(): VerseComparisonData | null {
    return this.state$.value.verseComparisonData;
  }
}
