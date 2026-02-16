import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CrossReference } from '../../../../models';
import { CrossReferencesService } from '../../../../core/services/cross-references.service';

/**
 * Cross-References Panel Component
 * Displays cross-reference links for the currently viewed chapter.
 * Users can click references to navigate to related verses.
 */
@Component({
  selector: 'app-cross-references-panel',
  imports: [CommonModule],
  templateUrl: './cross-references-panel.html',
  styleUrl: './cross-references-panel.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrossReferencesPanel implements OnChanges {
  @Input() chapterId: string | null = null;
  @Output() navigateToVerse = new EventEmitter<{ verseId: string; reference: string }>();

  isExpanded = false;
  chapterRefs: { verseId: string; verseNumber: string; refs: CrossReference[] }[] = [];

  constructor(
    private crossRefService: CrossReferencesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['chapterId'] && this.chapterId) {
      this.loadReferences();
    }
  }

  private loadReferences(): void {
    if (!this.chapterId) {
      this.chapterRefs = [];
      return;
    }

    const refsMap = this.crossRefService.getCrossReferencesForChapter(this.chapterId);
    this.chapterRefs = [];

    refsMap.forEach((refs, verseId) => {
      const parts = verseId.split('.');
      const verseNumber = parts[parts.length - 1];
      this.chapterRefs.push({ verseId, verseNumber, refs });
    });

    // Sort by verse number
    this.chapterRefs.sort((a, b) => parseInt(a.verseNumber) - parseInt(b.verseNumber));
    this.cdr.markForCheck();
  }

  toggleExpanded(): void {
    this.isExpanded = !this.isExpanded;
  }

  onReferenceClick(ref: CrossReference): void {
    this.navigateToVerse.emit({
      verseId: ref.targetVerseId,
      reference: ref.targetReference,
    });
  }

  getRelationshipLabel(relationship: CrossReference['relationship']): string {
    return this.crossRefService.getRelationshipLabel(relationship);
  }

  getRelationshipClass(relationship: CrossReference['relationship']): string {
    return `ref-${relationship}`;
  }

  trackByVerseId(_index: number, item: { verseId: string }): string {
    return item.verseId;
  }

  trackByTargetId(_index: number, item: CrossReference): string {
    return item.targetVerseId;
  }
}
