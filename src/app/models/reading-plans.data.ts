import { ReadingPlan } from './user-data.model';

/**
 * Pre-defined reading plans for users to follow
 */
export const READING_PLANS: ReadingPlan[] = [
  {
    id: 'bible-in-year',
    name: 'Bible in a Year',
    description: 'Read the entire Bible in 365 days with daily Old and New Testament readings',
    totalDays: 365,
    readings: generateBibleInYearPlan()
  },
  {
    id: 'new-testament-90',
    name: 'New Testament in 90 Days',
    description: 'Complete the New Testament in three months',
    totalDays: 90,
    readings: generateNewTestament90Plan()
  },
  {
    id: 'psalms-30',
    name: 'Psalms in 30 Days',
    description: 'Journey through all 150 Psalms in a month',
    totalDays: 30,
    readings: generatePsalms30Plan()
  },
  {
    id: 'gospels-30',
    name: 'The Gospels in 30 Days',
    description: 'Read Matthew, Mark, Luke, and John in one month',
    totalDays: 30,
    readings: generateGospels30Plan()
  },
  {
    id: 'proverbs-31',
    name: 'Proverbs in 31 Days',
    description: 'One chapter of wisdom each day for a month',
    totalDays: 31,
    readings: generateProverbs31Plan()
  }
];

function generateBibleInYearPlan() {
  // All 66 books of the Bible with chapter counts
  const otBooks = [
    { id: 'GEN', chapters: 50 },
    { id: 'EXO', chapters: 40 },
    { id: 'LEV', chapters: 27 },
    { id: 'NUM', chapters: 36 },
    { id: 'DEU', chapters: 34 },
    { id: 'JOS', chapters: 24 },
    { id: 'JDG', chapters: 21 },
    { id: 'RUT', chapters: 4 },
    { id: '1SA', chapters: 31 },
    { id: '2SA', chapters: 24 },
    { id: '1KI', chapters: 22 },
    { id: '2KI', chapters: 25 },
    { id: '1CH', chapters: 29 },
    { id: '2CH', chapters: 36 },
    { id: 'EZR', chapters: 10 },
    { id: 'NEH', chapters: 13 },
    { id: 'EST', chapters: 10 },
    { id: 'JOB', chapters: 42 },
    { id: 'PSA', chapters: 150 },
    { id: 'PRO', chapters: 31 },
    { id: 'ECC', chapters: 12 },
    { id: 'SNG', chapters: 8 },
    { id: 'ISA', chapters: 66 },
    { id: 'JER', chapters: 52 },
    { id: 'LAM', chapters: 5 },
    { id: 'EZK', chapters: 48 },
    { id: 'DAN', chapters: 12 },
    { id: 'HOS', chapters: 14 },
    { id: 'JOL', chapters: 3 },
    { id: 'AMO', chapters: 9 },
    { id: 'OBA', chapters: 1 },
    { id: 'JON', chapters: 4 },
    { id: 'MIC', chapters: 7 },
    { id: 'NAM', chapters: 3 },
    { id: 'HAB', chapters: 3 },
    { id: 'ZEP', chapters: 3 },
    { id: 'HAG', chapters: 2 },
    { id: 'ZEC', chapters: 14 },
    { id: 'MAL', chapters: 4 },
  ];

  const ntBooks = [
    { id: 'MAT', chapters: 28 },
    { id: 'MRK', chapters: 16 },
    { id: 'LUK', chapters: 24 },
    { id: 'JHN', chapters: 21 },
    { id: 'ACT', chapters: 28 },
    { id: 'ROM', chapters: 16 },
    { id: '1CO', chapters: 16 },
    { id: '2CO', chapters: 13 },
    { id: 'GAL', chapters: 6 },
    { id: 'EPH', chapters: 6 },
    { id: 'PHP', chapters: 4 },
    { id: 'COL', chapters: 4 },
    { id: '1TH', chapters: 5 },
    { id: '2TH', chapters: 3 },
    { id: '1TI', chapters: 6 },
    { id: '2TI', chapters: 4 },
    { id: 'TIT', chapters: 3 },
    { id: 'PHM', chapters: 1 },
    { id: 'HEB', chapters: 13 },
    { id: 'JAS', chapters: 5 },
    { id: '1PE', chapters: 5 },
    { id: '2PE', chapters: 3 },
    { id: '1JN', chapters: 5 },
    { id: '2JN', chapters: 1 },
    { id: '3JN', chapters: 1 },
    { id: 'JUD', chapters: 1 },
    { id: 'REV', chapters: 22 },
  ];

  // Build flat chapter lists
  const otChapters: string[] = [];
  otBooks.forEach(book => {
    for (let ch = 1; ch <= book.chapters; ch++) {
      otChapters.push(`${book.id}.${ch}`);
    }
  });

  const ntChapters: string[] = [];
  ntBooks.forEach(book => {
    for (let ch = 1; ch <= book.chapters; ch++) {
      ntChapters.push(`${book.id}.${ch}`);
    }
  });

  // Distribute OT (~929 chapters) and NT (~260 chapters) across 365 days
  // OT: ~2-3 chapters/day, NT: ~1 chapter/day (some days share)
  const otPerDay = otChapters.length / 365;
  const ntPerDay = ntChapters.length / 365;

  const readings = [];
  for (let day = 1; day <= 365; day++) {
    const passages: string[] = [];

    // OT readings for this day
    const otStart = Math.floor((day - 1) * otPerDay);
    const otEnd = Math.min(Math.floor(day * otPerDay), otChapters.length);
    for (let i = otStart; i < otEnd; i++) {
      passages.push(otChapters[i]);
    }

    // NT reading for this day
    const ntStart = Math.floor((day - 1) * ntPerDay);
    const ntEnd = Math.min(Math.floor(day * ntPerDay), ntChapters.length);
    for (let i = ntStart; i < ntEnd; i++) {
      passages.push(ntChapters[i]);
    }

    // Ensure every day has at least one passage
    if (passages.length === 0) {
      const otIdx = Math.min(day - 1, otChapters.length - 1);
      passages.push(otChapters[otIdx]);
    }

    readings.push({
      day,
      passages,
      completed: false
    });
  }

  return readings;
}

function generateNewTestament90Plan() {
  const ntBooks = [
    { id: 'MAT', chapters: 28 },
    { id: 'MRK', chapters: 16 },
    { id: 'LUK', chapters: 24 },
    { id: 'JHN', chapters: 21 },
    { id: 'ACT', chapters: 28 },
    { id: 'ROM', chapters: 16 },
    { id: '1CO', chapters: 16 },
    { id: '2CO', chapters: 13 },
    { id: 'GAL', chapters: 6 },
    { id: 'EPH', chapters: 6 },
    { id: 'PHP', chapters: 4 },
    { id: 'COL', chapters: 4 },
    { id: '1TH', chapters: 5 },
    { id: '2TH', chapters: 3 },
    { id: '1TI', chapters: 6 },
    { id: '2TI', chapters: 4 },
    { id: 'TIT', chapters: 3 },
    { id: 'PHM', chapters: 1 },
    { id: 'HEB', chapters: 13 },
    { id: 'JAS', chapters: 5 },
    { id: '1PE', chapters: 5 },
    { id: '2PE', chapters: 3 },
    { id: '1JN', chapters: 5 },
    { id: '2JN', chapters: 1 },
    { id: '3JN', chapters: 1 },
    { id: 'JUD', chapters: 1 },
    { id: 'REV', chapters: 22 }
  ];

  const allChapters: string[] = [];
  ntBooks.forEach(book => {
    for (let ch = 1; ch <= book.chapters; ch++) {
      allChapters.push(`${book.id}.${ch}`);
    }
  });

  const chaptersPerDay = Math.ceil(allChapters.length / 90);
  const readings = [];

  for (let day = 1; day <= 90; day++) {
    const start = (day - 1) * chaptersPerDay;
    const end = Math.min(start + chaptersPerDay, allChapters.length);
    readings.push({
      day,
      passages: allChapters.slice(start, end),
      completed: false
    });
  }

  return readings;
}

function generatePsalms30Plan() {
  const readings = [];
  const chaptersPerDay = 5;

  for (let day = 1; day <= 30; day++) {
    const passages = [];
    for (let i = 0; i < chaptersPerDay; i++) {
      const psalmNum = (day - 1) * chaptersPerDay + i + 1;
      if (psalmNum <= 150) {
        passages.push(`PSA.${psalmNum}`);
      }
    }
    readings.push({
      day,
      passages,
      completed: false
    });
  }

  return readings;
}

function generateGospels30Plan() {
  const gospels = [
    { id: 'MAT', chapters: 28 },
    { id: 'MRK', chapters: 16 },
    { id: 'LUK', chapters: 24 },
    { id: 'JHN', chapters: 21 }
  ];

  const allChapters: string[] = [];
  gospels.forEach(book => {
    for (let ch = 1; ch <= book.chapters; ch++) {
      allChapters.push(`${book.id}.${ch}`);
    }
  });

  const chaptersPerDay = Math.ceil(allChapters.length / 30);
  const readings = [];

  for (let day = 1; day <= 30; day++) {
    const start = (day - 1) * chaptersPerDay;
    const end = Math.min(start + chaptersPerDay, allChapters.length);
    readings.push({
      day,
      passages: allChapters.slice(start, end),
      completed: false
    });
  }

  return readings;
}

function generateProverbs31Plan() {
  const readings = [];

  for (let day = 1; day <= 31; day++) {
    readings.push({
      day,
      passages: [`PRO.${day}`],
      completed: false
    });
  }

  return readings;
}

export function getReadingPlanById(id: string): ReadingPlan | undefined {
  return READING_PLANS.find(p => p.id === id);
}
