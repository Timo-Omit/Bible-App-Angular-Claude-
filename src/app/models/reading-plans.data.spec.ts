import { READING_PLANS, getReadingPlanById } from './reading-plans.data';

describe('Reading Plans Data', () => {
  it('should export 5 reading plans', () => {
    expect(READING_PLANS.length).toBe(5);
  });

  it('should have unique plan IDs', () => {
    const ids = READING_PLANS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe('Bible in a Year', () => {
    const plan = READING_PLANS.find(p => p.id === 'bible-in-year')!;

    it('should exist', () => {
      expect(plan).toBeTruthy();
    });

    it('should have 365 days', () => {
      expect(plan.totalDays).toBe(365);
      expect(plan.readings.length).toBe(365);
    });

    it('should have passages for every day', () => {
      plan.readings.forEach(reading => {
        expect(reading.passages.length).toBeGreaterThan(0);
      });
    });

    it('should cover Old Testament books', () => {
      const allPassages = plan.readings.flatMap(r => r.passages);
      expect(allPassages.some(p => p.startsWith('GEN.'))).toBe(true);
      expect(allPassages.some(p => p.startsWith('PSA.'))).toBe(true);
      expect(allPassages.some(p => p.startsWith('ISA.'))).toBe(true);
      expect(allPassages.some(p => p.startsWith('MAL.'))).toBe(true);
    });

    it('should cover New Testament books', () => {
      const allPassages = plan.readings.flatMap(r => r.passages);
      expect(allPassages.some(p => p.startsWith('MAT.'))).toBe(true);
      expect(allPassages.some(p => p.startsWith('REV.'))).toBe(true);
      expect(allPassages.some(p => p.startsWith('ROM.'))).toBe(true);
    });

    it('should have day numbers in order', () => {
      plan.readings.forEach((reading, index) => {
        expect(reading.day).toBe(index + 1);
      });
    });

    it('should not have any placeholder text', () => {
      plan.readings.forEach(reading => {
        reading.passages.forEach(passage => {
          expect(passage).not.toContain('Day ');
          expect(passage).toMatch(/^[A-Z0-9]+\.\d+$/);
        });
      });
    });

    it('should start all days as not completed', () => {
      plan.readings.forEach(reading => {
        expect(reading.completed).toBe(false);
      });
    });
  });

  describe('New Testament in 90 Days', () => {
    const plan = READING_PLANS.find(p => p.id === 'new-testament-90')!;

    it('should exist', () => {
      expect(plan).toBeTruthy();
    });

    it('should have 90 days', () => {
      expect(plan.totalDays).toBe(90);
      expect(plan.readings.length).toBe(90);
    });

    it('should include only NT books', () => {
      const otBookPrefixes = ['GEN', 'EXO', 'LEV', 'NUM', 'DEU', 'PSA', 'ISA'];
      const allPassages = plan.readings.flatMap(r => r.passages);
      otBookPrefixes.forEach(prefix => {
        expect(allPassages.some(p => p.startsWith(`${prefix}.`))).toBe(false);
      });
    });

    it('should start with Matthew', () => {
      const firstPassage = plan.readings[0].passages[0];
      expect(firstPassage).toMatch(/^MAT\./);
    });
  });

  describe('Psalms in 30 Days', () => {
    const plan = READING_PLANS.find(p => p.id === 'psalms-30')!;

    it('should have 30 days', () => {
      expect(plan.totalDays).toBe(30);
      expect(plan.readings.length).toBe(30);
    });

    it('should cover all 150 Psalms', () => {
      const allPassages = plan.readings.flatMap(r => r.passages);
      expect(allPassages.length).toBe(150);
      for (let i = 1; i <= 150; i++) {
        expect(allPassages).toContain(`PSA.${i}`);
      }
    });

    it('should read 5 psalms per day', () => {
      plan.readings.forEach(reading => {
        expect(reading.passages.length).toBe(5);
      });
    });
  });

  describe('Gospels in 30 Days', () => {
    const plan = READING_PLANS.find(p => p.id === 'gospels-30')!;

    it('should have 30 days', () => {
      expect(plan.totalDays).toBe(30);
      expect(plan.readings.length).toBe(30);
    });

    it('should include all four Gospels', () => {
      const allPassages = plan.readings.flatMap(r => r.passages);
      expect(allPassages.some(p => p.startsWith('MAT.'))).toBe(true);
      expect(allPassages.some(p => p.startsWith('MRK.'))).toBe(true);
      expect(allPassages.some(p => p.startsWith('LUK.'))).toBe(true);
      expect(allPassages.some(p => p.startsWith('JHN.'))).toBe(true);
    });

    it('should cover 89 total chapters', () => {
      const allPassages = plan.readings.flatMap(r => r.passages);
      // MAT 28 + MRK 16 + LUK 24 + JHN 21 = 89
      expect(allPassages.length).toBe(89);
    });
  });

  describe('Proverbs in 31 Days', () => {
    const plan = READING_PLANS.find(p => p.id === 'proverbs-31')!;

    it('should have 31 days', () => {
      expect(plan.totalDays).toBe(31);
      expect(plan.readings.length).toBe(31);
    });

    it('should have exactly one chapter per day', () => {
      plan.readings.forEach(reading => {
        expect(reading.passages.length).toBe(1);
      });
    });

    it('should cover Proverbs 1-31', () => {
      plan.readings.forEach((reading, index) => {
        expect(reading.passages[0]).toBe(`PRO.${index + 1}`);
      });
    });
  });

  describe('getReadingPlanById', () => {
    it('should return a plan by ID', () => {
      const plan = getReadingPlanById('bible-in-year');
      expect(plan).toBeTruthy();
      expect(plan!.name).toBe('Bible in a Year');
    });

    it('should return undefined for unknown ID', () => {
      expect(getReadingPlanById('nonexistent')).toBeUndefined();
    });
  });
});
