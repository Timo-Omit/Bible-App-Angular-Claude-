import { Injectable } from '@angular/core';
import { CrossReference } from '../../models';

/**
 * Cross-References Service
 * Provides cross-reference data for Bible verses.
 * Contains a curated set of well-known cross-references organized by verse ID.
 */
@Injectable({
  providedIn: 'root',
})
export class CrossReferencesService {
  /**
   * Curated cross-reference data for popular verses.
   * Maps source verse ID patterns to arrays of related verses.
   */
  private readonly CROSS_REFS: Record<string, CrossReference[]> = {
    'GEN.1.1': [
      { sourceVerseId: 'GEN.1.1', targetVerseId: 'JHN.1.1', targetReference: 'John 1:1', relationship: 'parallel' },
      { sourceVerseId: 'GEN.1.1', targetVerseId: 'HEB.11.3', targetReference: 'Hebrews 11:3', relationship: 'thematic' },
      { sourceVerseId: 'GEN.1.1', targetVerseId: 'PSA.33.6', targetReference: 'Psalm 33:6', relationship: 'thematic' },
      { sourceVerseId: 'GEN.1.1', targetVerseId: 'COL.1.16', targetReference: 'Colossians 1:16', relationship: 'thematic' },
    ],
    'GEN.1.26': [
      { sourceVerseId: 'GEN.1.26', targetVerseId: 'GEN.5.1', targetReference: 'Genesis 5:1', relationship: 'parallel' },
      { sourceVerseId: 'GEN.1.26', targetVerseId: '1CO.11.7', targetReference: '1 Corinthians 11:7', relationship: 'thematic' },
      { sourceVerseId: 'GEN.1.26', targetVerseId: 'COL.3.10', targetReference: 'Colossians 3:10', relationship: 'thematic' },
    ],
    'GEN.3.15': [
      { sourceVerseId: 'GEN.3.15', targetVerseId: 'ROM.16.20', targetReference: 'Romans 16:20', relationship: 'prophecy' },
      { sourceVerseId: 'GEN.3.15', targetVerseId: 'GAL.4.4', targetReference: 'Galatians 4:4', relationship: 'prophecy' },
      { sourceVerseId: 'GEN.3.15', targetVerseId: 'REV.12.17', targetReference: 'Revelation 12:17', relationship: 'prophecy' },
    ],
    'PSA.23.1': [
      { sourceVerseId: 'PSA.23.1', targetVerseId: 'JHN.10.11', targetReference: 'John 10:11', relationship: 'prophecy' },
      { sourceVerseId: 'PSA.23.1', targetVerseId: 'HEB.13.20', targetReference: 'Hebrews 13:20', relationship: 'thematic' },
      { sourceVerseId: 'PSA.23.1', targetVerseId: '1PE.2.25', targetReference: '1 Peter 2:25', relationship: 'thematic' },
      { sourceVerseId: 'PSA.23.1', targetVerseId: 'ISA.40.11', targetReference: 'Isaiah 40:11', relationship: 'parallel' },
    ],
    'PSA.119.105': [
      { sourceVerseId: 'PSA.119.105', targetVerseId: 'PRO.6.23', targetReference: 'Proverbs 6:23', relationship: 'parallel' },
      { sourceVerseId: 'PSA.119.105', targetVerseId: '2PE.1.19', targetReference: '2 Peter 1:19', relationship: 'thematic' },
    ],
    'ISA.7.14': [
      { sourceVerseId: 'ISA.7.14', targetVerseId: 'MAT.1.23', targetReference: 'Matthew 1:23', relationship: 'prophecy' },
      { sourceVerseId: 'ISA.7.14', targetVerseId: 'LUK.1.31', targetReference: 'Luke 1:31', relationship: 'prophecy' },
    ],
    'ISA.9.6': [
      { sourceVerseId: 'ISA.9.6', targetVerseId: 'LUK.2.11', targetReference: 'Luke 2:11', relationship: 'prophecy' },
      { sourceVerseId: 'ISA.9.6', targetVerseId: 'JHN.1.14', targetReference: 'John 1:14', relationship: 'prophecy' },
      { sourceVerseId: 'ISA.9.6', targetVerseId: 'EPH.2.14', targetReference: 'Ephesians 2:14', relationship: 'thematic' },
    ],
    'ISA.40.31': [
      { sourceVerseId: 'ISA.40.31', targetVerseId: 'PSA.103.5', targetReference: 'Psalm 103:5', relationship: 'parallel' },
      { sourceVerseId: 'ISA.40.31', targetVerseId: '2CO.4.16', targetReference: '2 Corinthians 4:16', relationship: 'thematic' },
    ],
    'ISA.53.5': [
      { sourceVerseId: 'ISA.53.5', targetVerseId: '1PE.2.24', targetReference: '1 Peter 2:24', relationship: 'quote' },
      { sourceVerseId: 'ISA.53.5', targetVerseId: 'ROM.4.25', targetReference: 'Romans 4:25', relationship: 'thematic' },
      { sourceVerseId: 'ISA.53.5', targetVerseId: 'MAT.8.17', targetReference: 'Matthew 8:17', relationship: 'quote' },
    ],
    'JER.29.11': [
      { sourceVerseId: 'JER.29.11', targetVerseId: 'ROM.8.28', targetReference: 'Romans 8:28', relationship: 'thematic' },
      { sourceVerseId: 'JER.29.11', targetVerseId: 'PRO.19.21', targetReference: 'Proverbs 19:21', relationship: 'parallel' },
    ],
    'MAT.5.3': [
      { sourceVerseId: 'MAT.5.3', targetVerseId: 'LUK.6.20', targetReference: 'Luke 6:20', relationship: 'parallel' },
      { sourceVerseId: 'MAT.5.3', targetVerseId: 'ISA.57.15', targetReference: 'Isaiah 57:15', relationship: 'thematic' },
    ],
    'MAT.28.19': [
      { sourceVerseId: 'MAT.28.19', targetVerseId: 'MRK.16.15', targetReference: 'Mark 16:15', relationship: 'parallel' },
      { sourceVerseId: 'MAT.28.19', targetVerseId: 'ACT.1.8', targetReference: 'Acts 1:8', relationship: 'thematic' },
      { sourceVerseId: 'MAT.28.19', targetVerseId: 'LUK.24.47', targetReference: 'Luke 24:47', relationship: 'parallel' },
    ],
    'JHN.1.1': [
      { sourceVerseId: 'JHN.1.1', targetVerseId: 'GEN.1.1', targetReference: 'Genesis 1:1', relationship: 'parallel' },
      { sourceVerseId: 'JHN.1.1', targetVerseId: '1JN.1.1', targetReference: '1 John 1:1', relationship: 'parallel' },
      { sourceVerseId: 'JHN.1.1', targetVerseId: 'REV.19.13', targetReference: 'Revelation 19:13', relationship: 'thematic' },
      { sourceVerseId: 'JHN.1.1', targetVerseId: 'COL.1.17', targetReference: 'Colossians 1:17', relationship: 'thematic' },
    ],
    'JHN.3.16': [
      { sourceVerseId: 'JHN.3.16', targetVerseId: 'ROM.5.8', targetReference: 'Romans 5:8', relationship: 'thematic' },
      { sourceVerseId: 'JHN.3.16', targetVerseId: '1JN.4.9', targetReference: '1 John 4:9', relationship: 'parallel' },
      { sourceVerseId: 'JHN.3.16', targetVerseId: 'ROM.6.23', targetReference: 'Romans 6:23', relationship: 'thematic' },
      { sourceVerseId: 'JHN.3.16', targetVerseId: 'EPH.2.8', targetReference: 'Ephesians 2:8', relationship: 'thematic' },
    ],
    'JHN.14.6': [
      { sourceVerseId: 'JHN.14.6', targetVerseId: 'ACT.4.12', targetReference: 'Acts 4:12', relationship: 'thematic' },
      { sourceVerseId: 'JHN.14.6', targetVerseId: '1TI.2.5', targetReference: '1 Timothy 2:5', relationship: 'thematic' },
      { sourceVerseId: 'JHN.14.6', targetVerseId: 'HEB.10.20', targetReference: 'Hebrews 10:20', relationship: 'thematic' },
    ],
    'ROM.3.23': [
      { sourceVerseId: 'ROM.3.23', targetVerseId: 'ROM.6.23', targetReference: 'Romans 6:23', relationship: 'thematic' },
      { sourceVerseId: 'ROM.3.23', targetVerseId: '1JN.1.8', targetReference: '1 John 1:8', relationship: 'parallel' },
      { sourceVerseId: 'ROM.3.23', targetVerseId: 'ISA.53.6', targetReference: 'Isaiah 53:6', relationship: 'thematic' },
    ],
    'ROM.8.28': [
      { sourceVerseId: 'ROM.8.28', targetVerseId: 'JER.29.11', targetReference: 'Jeremiah 29:11', relationship: 'thematic' },
      { sourceVerseId: 'ROM.8.28', targetVerseId: 'EPH.1.11', targetReference: 'Ephesians 1:11', relationship: 'thematic' },
      { sourceVerseId: 'ROM.8.28', targetVerseId: 'GEN.50.20', targetReference: 'Genesis 50:20', relationship: 'thematic' },
    ],
    'ROM.12.2': [
      { sourceVerseId: 'ROM.12.2', targetVerseId: 'EPH.4.23', targetReference: 'Ephesians 4:23', relationship: 'parallel' },
      { sourceVerseId: 'ROM.12.2', targetVerseId: '1PE.1.14', targetReference: '1 Peter 1:14', relationship: 'thematic' },
    ],
    'PHP.4.13': [
      { sourceVerseId: 'PHP.4.13', targetVerseId: '2CO.12.9', targetReference: '2 Corinthians 12:9', relationship: 'thematic' },
      { sourceVerseId: 'PHP.4.13', targetVerseId: 'ISA.40.31', targetReference: 'Isaiah 40:31', relationship: 'thematic' },
      { sourceVerseId: 'PHP.4.13', targetVerseId: 'EPH.3.16', targetReference: 'Ephesians 3:16', relationship: 'thematic' },
    ],
    'GAL.5.22': [
      { sourceVerseId: 'GAL.5.22', targetVerseId: 'EPH.5.9', targetReference: 'Ephesians 5:9', relationship: 'parallel' },
      { sourceVerseId: 'GAL.5.22', targetVerseId: 'COL.3.12', targetReference: 'Colossians 3:12', relationship: 'thematic' },
      { sourceVerseId: 'GAL.5.22', targetVerseId: '2PE.1.5', targetReference: '2 Peter 1:5', relationship: 'thematic' },
    ],
    'EPH.2.8': [
      { sourceVerseId: 'EPH.2.8', targetVerseId: 'ROM.3.24', targetReference: 'Romans 3:24', relationship: 'parallel' },
      { sourceVerseId: 'EPH.2.8', targetVerseId: 'TIT.3.5', targetReference: 'Titus 3:5', relationship: 'thematic' },
      { sourceVerseId: 'EPH.2.8', targetVerseId: 'JHN.3.16', targetReference: 'John 3:16', relationship: 'thematic' },
    ],
    'HEB.11.1': [
      { sourceVerseId: 'HEB.11.1', targetVerseId: 'ROM.8.24', targetReference: 'Romans 8:24', relationship: 'thematic' },
      { sourceVerseId: 'HEB.11.1', targetVerseId: '2CO.5.7', targetReference: '2 Corinthians 5:7', relationship: 'thematic' },
    ],
    'REV.21.4': [
      { sourceVerseId: 'REV.21.4', targetVerseId: 'ISA.25.8', targetReference: 'Isaiah 25:8', relationship: 'prophecy' },
      { sourceVerseId: 'REV.21.4', targetVerseId: 'ISA.65.19', targetReference: 'Isaiah 65:19', relationship: 'prophecy' },
      { sourceVerseId: 'REV.21.4', targetVerseId: '1CO.15.26', targetReference: '1 Corinthians 15:26', relationship: 'thematic' },
    ],
  };

  /**
   * Get cross-references for a specific verse
   */
  getCrossReferences(verseId: string): CrossReference[] {
    return this.CROSS_REFS[verseId] || [];
  }

  /**
   * Get cross-references for all verses in a chapter
   */
  getCrossReferencesForChapter(chapterId: string): Map<string, CrossReference[]> {
    const result = new Map<string, CrossReference[]>();

    for (const [sourceId, refs] of Object.entries(this.CROSS_REFS)) {
      // Check if the verse belongs to this chapter (e.g., "GEN.1" matches "GEN.1.1")
      if (sourceId.startsWith(chapterId + '.')) {
        result.set(sourceId, refs);
      }
    }

    return result;
  }

  /**
   * Check if a verse has cross-references
   */
  hasReferences(verseId: string): boolean {
    return verseId in this.CROSS_REFS;
  }

  /**
   * Get the relationship label for display
   */
  getRelationshipLabel(relationship: CrossReference['relationship']): string {
    switch (relationship) {
      case 'quote':
        return 'Quoted in';
      case 'parallel':
        return 'Parallel';
      case 'thematic':
        return 'Related';
      case 'prophecy':
        return 'Fulfilled in';
    }
  }
}
