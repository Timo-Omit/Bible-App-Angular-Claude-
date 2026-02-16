# The Sacred Scrolls - Bible App Developer Guide

## A Complete Guide to Understanding This Angular Application

---

## Table of Contents

1. [Introduction](#introduction)
2. [How Angular Apps Work](#how-angular-apps-work)
3. [The Three Main Concepts](#the-three-main-concepts)
4. [How HTML, CSS, and TypeScript Work Together](#how-html-css-and-typescript-work-together)
5. [Project Structure](#project-structure)
6. [Application Startup & Configuration](#application-startup--configuration)
7. [Data Flow & State Management](#data-flow--state-management)
8. [Components Reference](#components-reference)
9. [Services Reference](#services-reference)
10. [Models Reference](#models-reference)
11. [Styling Architecture](#styling-architecture)
12. [How Everything Connects](#how-everything-connects)
13. [Features Deep Dive](#features-deep-dive)
14. [Common Patterns](#common-patterns)

---

## Introduction

This is "The Sacred Scrolls" - a full-featured Angular Bible reading application styled with Ravenclaw-inspired colors (blue, bronze, silver). This guide explains how every piece fits together.

**What the app does:**

| Feature | Description |
|---------|-------------|
| Bible Reading | Display text from multiple translations via scripture.api.bible |
| Search | Full-text search with fuzzy matching |
| Bookmarks | Save verses with collections (Favorites, Comfort, Promises, Prayer, Study) |
| Highlights | Color-code verses (yellow, green, blue, pink, orange) |
| Notes | Personal annotations on verses |
| Reading History | Track and continue recent chapters |
| Reading Plans | 5 guided plans (Bible in a Year, NT in 90 Days, Psalms, Gospels, Proverbs) |
| Reading Progress | Track overall Bible completion percentage |
| Cross-References | Curated verse relationships (quotes, parallels, prophecy, thematic) |
| Verse Comparison | Compare a verse across multiple translations side-by-side |
| Share Cards | Generate styled image cards of verses (6 themes) |
| Audio | Text-to-speech Bible playback with controls |
| Verse of the Day | Daily rotating inspirational verse from curated list |
| Keyboard Shortcuts | 16 shortcuts for power users |
| Dark Mode | Light/dark theme with sepia reading mode |
| Accessibility | High contrast, reduced motion, font family options, screen reader support |
| PWA / Offline | Install as app, cache chapters in IndexedDB for offline reading |
| Mobile UX | Swipe navigation, bottom nav bar, fullscreen reading mode |
| Data Portability | Export/import all user data as JSON |

---

## How Angular Apps Work

### The Startup Sequence

When someone opens the app in a browser:

```
1. Browser loads index.html
        ↓
2. index.html shows loading animation, loads fonts, links manifest
        ↓
3. Angular loads main.ts (the entry point)
        ↓
4. main.ts bootstraps the App component using appConfig
        ↓
5. appConfig registers: Router, HttpClient + API interceptor, ServiceWorker
        ↓
6. Router resolves URL → loads BibleReader component
        ↓
7. BibleReader loads all 17 child components
        ↓
8. Loading animation fades out → User sees the app!
```

### File Locations for Startup

| Step | File | What It Does |
|------|------|-------------|
| 1 | `src/index.html` | HTML shell with meta tags, fonts, loading screen |
| 2 | `src/main.ts` | Calls `bootstrapApplication(App, appConfig)` |
| 3 | `src/app/app.config.ts` | Registers providers: router, HTTP, service worker |
| 4 | `src/app/app.ts` | Root component, renders `<router-outlet>` |
| 5 | `src/app/app.routes.ts` | Maps `/` to `BibleReader`, `**` redirects to `/` |
| 6 | `src/app/features/bible-reader/bible-reader/bible-reader.ts` | Main app logic |

---

## The Three Main Concepts

### 1. Components (The Visual Parts)

Components are the UI pieces you see on screen. Each one is a self-contained unit with three files:

```
verse-display/
  ├── verse-display.ts      ← TypeScript: Logic, data binding, event handlers
  ├── verse-display.html    ← HTML Template: Structure, Angular directives
  └── verse-display.css     ← CSS Styles: Scoped to this component only
```

The `.ts` file ties them together:

```typescript
@Component({
  selector: 'app-verse-display',       // The HTML tag other components use
  templateUrl: './verse-display.html',  // Points to the HTML file
  styleUrl: './verse-display.css',      // Points to the CSS file
  standalone: true,                     // No NgModule needed
  changeDetection: ChangeDetectionStrategy.OnPush  // Performance optimization
})
export class VerseDisplay {
  @Input() verseContent: string | null = null;   // Data IN from parent
  @Output() verseClicked = new EventEmitter();   // Events OUT to parent
}
```

### 2. Services (The Workers)

Services handle behind-the-scenes work. They're shared across components via dependency injection.

```typescript
@Injectable({ providedIn: 'root' })  // Available everywhere, single instance
export class UserDataService {
  // BehaviorSubjects hold state and notify subscribers
  private bookmarksSubject = new BehaviorSubject<Bookmark[]>([]);
  bookmarks$ = this.bookmarksSubject.asObservable();  // Read-only stream

  addBookmark(data) {
    const bookmarks = [...this.bookmarksSubject.value, newBookmark];
    this.bookmarksSubject.next(bookmarks);           // Notify all subscribers
    localStorage.setItem('key', JSON.stringify(bookmarks));  // Persist
  }
}
```

### 3. Models (The Data Shapes)

Models define TypeScript interfaces - blueprints for what data looks like:

```typescript
interface Bookmark {
  id: string;           // Unique identifier
  bibleId: string;      // Which Bible translation
  chapterId: string;    // e.g., "GEN.1"
  verseId?: string;     // Optional: specific verse
  reference: string;    // Human-readable: "Genesis 1:1"
  createdAt: number;    // Unix timestamp
  collectionId?: string; // Optional folder
}
```

---

## How HTML, CSS, and TypeScript Work Together

This is a key concept. Each component's three files collaborate:

### The TypeScript (.ts) Defines the Data and Logic

```typescript
// verse-display.ts
export class VerseDisplay {
  @Input() verseContent: string | null = null;  // Parent passes HTML content
  @Input() highlightedVerseId: string | null = null;

  selectedVerses = new Set<string>();
  showCopyTooltip = false;
  readingProgress = 0;

  get sanitizedContent(): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.verseContent);
  }

  onScroll(event: Event): void {
    const el = event.target as HTMLElement;
    this.readingProgress = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100;
  }

  copySelectedVerses(): void {
    // ... logic to copy text to clipboard
    this.showCopyTooltip = true;
  }
}
```

### The HTML (.html) Binds to the TypeScript

```html
<!-- verse-display.html -->

<!-- [property]="expression" binds TypeScript → HTML (one-way) -->
<div class="reading-progress-bar">
  <div class="progress-fill" [style.width.%]="readingProgress"></div>
</div>

<!-- (event)="handler()" binds HTML → TypeScript -->
<div class="verse-content"
     [innerHTML]="sanitizedContent"
     (scroll)="onScroll($event)">
</div>

<!-- @if is Angular's conditional rendering -->
@if (showCopyTooltip) {
  <div class="copy-tooltip">{{ tooltipMessage }}</div>
}

<!-- *ngIf is the directive form of conditional rendering -->
<div class="multi-copy-controls" *ngIf="selectedVerses.size > 0">
  <button class="copy-selected-btn" (click)="copySelectedVerses()">
    Copy {{ selectedVerses.size }} verses
  </button>
</div>
```

### The CSS (.css) Styles the HTML Elements

```css
/* verse-display.css */

/* Styles are SCOPED - they only affect THIS component's HTML */
.verse-content {
  background: var(--parchment, #f9f3e8);  /* Uses CSS variable with fallback */
  border: 2px solid var(--bronze, #cd7f32);
  border-radius: 12px;
  padding: 50px;
  font-family: 'Garamond', serif;
  font-size: 1.18rem;
  line-height: 2.4;
  color: var(--ink-black, #1a1410);
  max-height: 600px;
  overflow-y: auto;
}

/* :deep() pierces into innerHTML content (API-rendered HTML) */
.verse-content :deep(.v) {
  font-size: 0.6rem;
  color: var(--bronze);
  cursor: pointer;
  transition: all 0.2s ease;
}

/* Dark mode override using :host-context */
:host-context(body.dark-mode) .verse-content {
  background: #1a1a2e;
  color: #e0d8c8;
}
```

### The Connection Flow

```
TypeScript Property                HTML Binding                     CSS Styling
─────────────────                  ────────────                     ───────────
readingProgress = 45        →   [style.width.%]="readingProgress" → .progress-fill { transition }
sanitizedContent            →   [innerHTML]="sanitizedContent"    → .verse-content { font, color }
showCopyTooltip = true      →   @if (showCopyTooltip) { ... }    → .copy-tooltip { position, bg }
selectedVerses.size > 0     →   *ngIf="selectedVerses.size > 0"  → .multi-copy-controls { fixed }
onScroll($event)            ←   (scroll)="onScroll($event)"      → .verse-content { overflow-y }
```

### Parent-Child Communication (HTML attributes on child tags)

```html
<!-- bible-reader.html (PARENT) -->
<app-verse-display
  [verseContent]="verseContent$ | async"
  [highlightedVerseId]="highlightedVerseId$ | async"
></app-verse-display>

<!-- The parent passes data DOWN via [brackets] -->
<!-- The parent listens to events UP via (parentheses) -->

<app-mobile-bottom-nav
  [hasChapter]="hasChapter"
  [isFullscreen]="isFullscreenReading"
  (previousChapter)="navigateToPreviousChapter()"
  (nextChapter)="navigateToNextChapter()"
  (toggleFullscreen)="toggleFullscreenReading()"
  (openBookmarks)="openBookmarksPanel()"
  (openSearch)="focusSearchInput()"
></app-mobile-bottom-nav>
```

```typescript
// mobile-bottom-nav.ts (CHILD)
export class MobileBottomNav {
  @Input() hasChapter = false;       // Receives from parent via [hasChapter]
  @Input() isFullscreen = false;     // Receives from parent via [isFullscreen]

  @Output() previousChapter = new EventEmitter<void>();  // Sends to parent via (previousChapter)
  @Output() nextChapter = new EventEmitter<void>();
  @Output() toggleFullscreen = new EventEmitter<void>();
  @Output() openBookmarks = new EventEmitter<void>();
  @Output() openSearch = new EventEmitter<void>();

  onPrevious(): void {
    this.previousChapter.emit();  // Fires the event, parent's handler runs
  }
}
```

```css
/* mobile-bottom-nav.css */
/* :host targets the component element itself (<app-mobile-bottom-nav>) */
:host {
  display: none;  /* Hidden by default */
}

@media (max-width: 768px) {
  :host {
    display: block;  /* Only visible on mobile */
  }
}
```

---

## Project Structure

```
src/
├── index.html                     ← HTML shell: meta tags, fonts, loading screen
├── main.ts                        ← Entry point: bootstrapApplication()
├── styles.css                     ← Global styles: CSS variables, dark mode, animations
│
├── environments/
│   ├── environment.ts             ← Dev config: apiKey, apiBaseUrl
│   └── environment.prod.ts        ← Prod config: same structure
│
├── app/
│   ├── app.ts                     ← Root component (renders <router-outlet>)
│   ├── app.html                   ← Just: <router-outlet></router-outlet>
│   ├── app.css                    ← Minimal root styles
│   ├── app.config.ts              ← Provider registration (router, HTTP, SW)
│   ├── app.routes.ts              ← Routes: "/" → BibleReader, "**" → redirect
│   ├── app.spec.ts                ← Root component test
│   │
│   ├── core/                      ← Shared services & interceptors
│   │   ├── services/
│   │   │   ├── bible-api.service.ts        ← API calls to scripture.api.bible
│   │   │   ├── bible-state.service.ts      ← Centralized state (BehaviorSubjects)
│   │   │   ├── search.service.ts           ← Search with caching
│   │   │   ├── audio.service.ts            ← HTML5 Audio API wrapper
│   │   │   ├── theme.service.ts            ← Light/dark mode + reading modes
│   │   │   ├── user-data.service.ts        ← Bookmarks, highlights, notes, history
│   │   │   ├── keyboard-shortcuts.service.ts ← 16 keyboard shortcuts
│   │   │   ├── modal.service.ts            ← Centralized modal state
│   │   │   ├── offline-cache.service.ts    ← IndexedDB chapter caching
│   │   │   ├── cross-references.service.ts ← Curated verse relationships
│   │   │   ├── bible-state.service.spec.ts ← Tests (19 tests)
│   │   │   └── user-data.service.spec.ts   ← Tests (48 tests)
│   │   │
│   │   └── interceptors/
│   │       └── api-key.interceptor.ts      ← Injects API key on scripture.api.bible requests
│   │
│   ├── models/                    ← TypeScript interfaces & data
│   │   ├── index.ts               ← Barrel export for all models
│   │   ├── api-response.model.ts  ← ApiResponse<T> wrapper
│   │   ├── bible.model.ts         ← Bible, AudioBible
│   │   ├── book.model.ts          ← Book
│   │   ├── chapter.model.ts       ← Chapter
│   │   ├── verse.model.ts         ← Verse, ChapterData
│   │   ├── search.model.ts        ← SearchQuery, SearchResult
│   │   ├── audio.model.ts         ← AudioBible, AudioChapter
│   │   ├── user-data.model.ts     ← Bookmark, Highlight, Note, Preferences, etc.
│   │   ├── reading-plans.data.ts  ← 5 pre-built reading plans with real chapters
│   │   └── reading-plans.data.spec.ts ← Tests (25 tests)
│   │
│   └── features/
│       └── bible-reader/
│           │
│           ├── bible-reader/              ← MAIN CONTAINER COMPONENT
│           │   ├── bible-reader.ts        ← Orchestrates everything (10 services)
│           │   ├── bible-reader.html      ← 146 lines: all child components
│           │   └── bible-reader.css       ← Header, fullscreen, responsive
│           │
│           └── components/                ← 17 CHILD COMPONENTS
│               ├── selection-panel/       ← Bible/Book/Chapter dropdowns
│               ├── verse-display/         ← Renders verses, scroll progress
│               ├── verse-toolbar/         ← Bookmark/highlight/note/copy/share
│               ├── search-bar/            ← Search input with options
│               ├── search-modal/          ← Search results overlay
│               ├── settings/              ← Theme, font, accessibility, export
│               ├── audio-player/          ← Play/pause, seek, volume
│               ├── verse-of-the-day/      ← Daily verse card
│               ├── reading-history/       ← Continue reading badges
│               ├── bookmarks-panel/       ← Saved bookmarks modal
│               ├── reading-plans/         ← Guided reading schedules
│               ├── reading-progress/      ← Bible completion tracker
│               ├── cross-references-panel/ ← Related verses by type
│               ├── keyboard-help/         ← Shortcut reference modal
│               ├── share-card/            ← Canvas-based image generator
│               ├── verse-comparison/      ← Multi-translation comparison
│               ├── pwa-install-prompt/    ← "Install as app" banner
│               ├── offline-indicator/     ← Offline status banner
│               ├── swipe-navigation/      ← Touch swipe wrapper
│               └── mobile-bottom-nav/     ← Fixed bottom bar (mobile only)
│
├── public/
│   ├── favicon.ico
│   ├── manifest.webmanifest       ← PWA manifest with icons & shortcuts
│   └── icons/                     ← App icons (72x72 through 512x512)
│
├── ngsw-config.json               ← Service worker caching strategy
├── angular.json                   ← Build config, budgets, assets
├── tsconfig.json                  ← TypeScript strict mode config
├── tsconfig.spec.json             ← Test TypeScript config (vitest/globals)
└── package.json                   ← Dependencies, scripts, prettier config
```

---

## Application Startup & Configuration

### app.config.ts - What Gets Registered

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),               // Global error catching
    provideRouter(routes),                              // URL routing
    provideHttpClient(withInterceptors([apiKeyInterceptor])), // HTTP + API key
    provideServiceWorker('ngsw-worker.js', {            // PWA offline support
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
};
```

### API Key Interceptor - How API Calls Get Authenticated

Every HTTP request passes through the interceptor at `core/interceptors/api-key.interceptor.ts`:

```typescript
export const apiKeyInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.includes('scripture.api.bible')) {
    const authReq = req.clone({
      setHeaders: {
        'api-key': environment.apiKey,  // From environments/environment.ts
        'Accept': '*/*'
      }
    });
    return next(authReq);  // Send modified request
  }
  return next(req);  // Pass through non-API requests unchanged
};
```

### Routes - URL Mapping

```typescript
export const routes: Routes = [
  {
    path: '',                  // Root URL: /
    component: BibleReader,    // Show the Bible reader
    title: 'The Sacred Scrolls - Bible Reader'
  },
  {
    path: '**',                // Any other URL
    redirectTo: ''             // Redirect to root
  }
];
```

---

## Data Flow & State Management

### The State Layer: BibleStateService

The app uses `BibleStateService` as a centralized state store (lightweight alternative to NgRx):

```
                         BibleStateService
                    ┌─────────────────────────┐
                    │  selectedBibleId$        │
                    │  selectedBookId$         │
                    │  selectedChapterId$      │
                    │  currentVerseContent$    │
                    │  highlightedVerseId$     │
                    │  isLoading$              │
                    │  error$                  │
                    └─────────────────────────┘
                      ▲           │
             setters  │           │ observables
                      │           ▼
        ┌─────────────────────────────────────┐
        │            BibleReader              │
        │  (subscribes & dispatches changes)  │
        └─────────┬───────────────┬───────────┘
                  │               │
         ┌────────▼─────┐  ┌─────▼────────┐
         │SelectionPanel│  │ VerseDisplay  │
         │(reads state, │  │(reads content)│
         │ sets state)  │  │              │
         └──────────────┘  └──────────────┘
```

### Cascade Reset Pattern

When a user changes their Bible selection, everything below resets automatically:

```
setSelectedBibleId("ESV")
    ↓ calls resetBooks()
        → selectedBookId = null
        ↓ calls resetChapters()
            → selectedChapterId = null
            ↓ calls resetVerses()
                → currentVerseContent = null
                → highlightedVerseId = null
```

### How Data Flows Through the App

```
                    ┌─────────────────────┐
                    │   scripture.api.bible│  (External API)
                    └──────────┬──────────┘
                               │ HTTP + API key header
                               ▼
                    ┌─────────────────────┐
                    │  BibleApiService    │  Fetches data, retries on failure
                    │  (with interceptor) │  Exponential backoff: 1s, 2s, 4s
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │  BibleStateService  │  Stores current state
                    │  (BehaviorSubjects) │  Notifies all subscribers
                    └──────────┬──────────┘
                               │
          ┌────────────────────┼────────────────────┐
          ▼                    ▼                     ▼
  ┌──────────────┐   ┌──────────────┐    ┌──────────────────┐
  │SelectionPanel│   │VerseDisplay  │    │  OfflineCache    │
  │Bible/Book/Ch │   │Shows verses  │    │  Caches chapter  │
  │  dropdowns   │   │Scroll track  │    │  in IndexedDB    │
  └──────────────┘   └──────────────┘    └──────────────────┘
```

### How User Data Is Saved

```
User clicks "Bookmark" on verse
        │
        ▼
VerseToolbar calls UserDataService.addBookmark({...})
        │
        ▼
UserDataService:
  1. Creates bookmark object with generated ID + timestamp
  2. Updates BehaviorSubject → bookmarksSubject.next(newBookmarks)
  3. Saves to localStorage → "bible_app_bookmarks"
        │
        ▼
All components subscribing to bookmarks$ get notified automatically
        │
        ├──→ BookmarksPanel re-renders with new bookmark
        ├──→ Settings shows updated bookmark count
        └──→ VerseToolbar icon shows "bookmarked" state
```

---

## Components Reference

### Main Container: BibleReader

**Location:** `features/bible-reader/bible-reader/`
**Role:** The orchestrator - coordinates all child components and services

**Injects 8 services:**

| Service | Purpose |
|---------|---------|
| `BibleStateService` | Read/write app state |
| `BibleApiService` | Fetch Bible data from API |
| `SearchService` | Execute searches |
| `UserDataService` | User bookmarks, highlights, notes, history |
| `KeyboardShortcutsService` | Handle keyboard events |
| `OfflineCacheService` | Cache chapters for offline |
| `ActivatedRoute` | Read URL query parameters |
| `Router` | Navigate/update URL |

**Key properties:**

```typescript
// Observable streams (from BibleStateService)
verseContent$ = this.stateService.currentVerseContent$;
highlightedVerseId$ = this.stateService.highlightedVerseId$;
selectedBibleId$ = this.stateService.selectedBibleId$;
selectedChapterId$ = this.stateService.selectedChapterId$;
isLoading$ = this.stateService.isLoading$;
error$ = this.stateService.error$;

// UI state
fontSize: number = 100;
isFullscreenReading = false;
showKeyboardHelp = false;
showReadingPlans = false;
showShareCard = false;
showVerseComparison = false;
searchModalVisible = false;
```

**How bible-reader.html organizes its 17 children:**

```html
<div class="bible-reader-container"
     [class.fullscreen-reading]="isFullscreenReading"
     [style.--font-scale]="fontSize / 100">

  <!-- Always visible -->
  <app-pwa-install-prompt></app-pwa-install-prompt>
  <app-offline-indicator></app-offline-indicator>

  <!-- Hidden in fullscreen mode (*ngIf="!isFullscreenReading") -->
  <header>...</header>
  <app-verse-of-the-day></app-verse-of-the-day>
  <app-reading-history></app-reading-history>
  <app-reading-progress></app-reading-progress>
  <app-selection-panel></app-selection-panel>
  <app-search-bar></app-search-bar>

  <!-- Always visible: verse display with swipe wrapper -->
  <app-swipe-navigation>
    <app-verse-display [verseContent]="verseContent$ | async"></app-verse-display>
  </app-swipe-navigation>

  <!-- Panels and players -->
  <app-cross-references-panel></app-cross-references-panel>
  <app-audio-player></app-audio-player>

  <!-- Modals (conditionally rendered) -->
  <app-search-modal></app-search-modal>
  <app-bookmarks-panel></app-bookmarks-panel>
  @if (showKeyboardHelp) { <app-keyboard-help></app-keyboard-help> }
  @if (showReadingPlans) { <app-reading-plans></app-reading-plans> }
  @if (showShareCard) { <app-share-card></app-share-card> }
  @if (showVerseComparison) { <app-verse-comparison></app-verse-comparison> }

  <!-- Mobile navigation (visible via CSS on ≤768px only) -->
  <app-mobile-bottom-nav></app-mobile-bottom-nav>
</div>
```

---

### Child Components

#### SelectionPanel
**Selector:** `app-selection-panel`
**Purpose:** Three cascading dropdowns - Bible translation, Book, Chapter
**Services:** `BibleApiService`, `BibleStateService`

How it works:
1. On init, fetches all Bible translations via `BibleApiService.getBibles()`
2. When user picks a Bible → calls `BibleStateService.setSelectedBibleId()` → fetches books
3. When user picks a book → calls `BibleStateService.setSelectedBookId()` → fetches chapters
4. When user picks a chapter → calls `BibleStateService.setSelectedChapterId()` → parent loads verses

```
User selects "KJV" → loads 66 books → selects "Genesis" → loads 50 chapters → selects "Chapter 1"
```

#### VerseDisplay
**Selector:** `app-verse-display`
**Inputs:** `verseContent: string | null`, `highlightedVerseId: string | null`
**Services:** `DomSanitizer`, `ElementRef`

How HTML/CSS/TS connect:
- **TS:** Sanitizes API HTML with `DomSanitizer.bypassSecurityTrustHtml()`, tracks scroll progress
- **HTML:** Uses `[innerHTML]="sanitizedContent"` to render API content, `(scroll)` to track reading
- **CSS:** Uses `:deep()` to style verse numbers (`.v`), highlights (`.verse-highlighted`), and headings inside the innerHTML content. Dark mode via `:host-context(body.dark-mode)`

#### VerseToolbar
**Selector:** `app-verse-toolbar`
**Inputs:** `verseId`, `chapterId`, `bibleId`, `reference`, `verseText`, `position`, `isVisible`
**Outputs:** `close`, `bookmarkAdded`, `highlightChanged`, `noteAdded`, `copySuccess`
**Services:** `UserDataService`

Floating toolbar when you click a verse. Provides: bookmark toggle, 5 highlight colors, note input, copy, share.

#### SearchBar
**Selector:** `app-search-bar`
**Inputs:** `disabled: boolean`
**Outputs:** `searchRequested: EventEmitter<SearchQuery>`

Form with: text query, fuzzy match toggle, filter-by-selection toggle.

#### SearchModal
**Selector:** `app-search-modal`
**Inputs:** `isVisible`, `results: SearchResult[]`, `isLoading`
**Outputs:** `verseSelected`, `modalClosed`

Overlay showing search results. Closes on Escape or backdrop click.

#### Settings
**Selector:** `app-settings`
**Outputs:** `openBookmarks`, `openReadingPlans`, `fontSizeChanged`, `preferencesChanged`
**Services:** `ThemeService`, `UserDataService`

Gear icon dropdown providing:
- Light/dark theme toggle
- Font size slider (+/-/reset)
- Font family: serif, sans-serif, dyslexia-friendly
- Line spacing: normal, relaxed, loose
- High contrast mode toggle
- Reduced motion toggle
- Notification toggle
- Data export/import buttons
- Bookmarks and Reading Plans shortcuts

#### AudioPlayer
**Selector:** `app-audio-player`
**Inputs:** `chapterId: string | null`, `bibleId: string | null`
**Services:** `AudioService`, `BibleApiService`

Plays audio Bible chapters. Shows play/pause, seek bar, volume control, time display. Checks for audio Bible availability on chapter change.

#### VerseOfTheDay
**Selector:** `app-verse-of-the-day`
**Outputs:** `navigateToVerse`
**Services:** `UserDataService`, `BibleApiService`

Displays daily verse from a curated list of 30 inspirational verses. Rotates by day-of-year. Expandable card with copy/share buttons.

#### ReadingHistory
**Selector:** `app-reading-history`
**Outputs:** `navigateToChapter`
**Services:** `UserDataService`

Shows recent chapters as clickable badges (e.g., "Genesis 3 - 2h ago"). Expandable, with clear history option.

#### BookmarksPanel
**Selector:** `app-bookmarks-panel`
**Outputs:** `navigateToVerse`, `close`
**Services:** `UserDataService`

Slide-in panel listing all bookmarks. Click to navigate, swipe/button to delete.

#### ReadingPlans
**Selector:** `app-reading-plans`
**Outputs:** `navigateToChapter`, `closed`
**Services:** `UserDataService`

Modal with 5 pre-built reading plans:

| Plan | Duration | Chapters |
|------|----------|----------|
| Bible in a Year | 365 days | All 1,189 chapters (OT + NT daily) |
| New Testament in 90 Days | 90 days | 260 chapters (~3/day) |
| Psalms in 30 Days | 30 days | 150 psalms (5/day) |
| Gospels in 30 Days | 30 days | 89 chapters (~3/day) |
| Proverbs in 31 Days | 31 days | 31 chapters (1/day) |

Three views: plan list → plan detail → progress tracker.

#### ReadingProgress
**Selector:** `app-reading-progress`
**Inputs:** `bibleId: string`, `bibleName: string`
**Services:** `UserDataService`

Progress bar showing Bible completion percentage. Expandable with stats: chapters read, remaining, estimated days, motivational messages.

#### CrossReferencesPanel
**Selector:** `app-cross-references-panel`
**Inputs:** `chapterId: string | null`
**Outputs:** `navigateToVerse`
**Services:** `CrossReferencesService`

Expandable panel showing cross-references for the current chapter. Color-coded chips by relationship type:
- Blue: Quoted in
- Green: Parallel
- Purple: Prophecy fulfilled
- Bronze: Thematically related

#### KeyboardHelp
**Selector:** `app-keyboard-help`
**Outputs:** `closed`
**Services:** `KeyboardShortcutsService`

Modal showing all 16 keyboard shortcuts:

| Key | Action |
|-----|--------|
| ← / → | Previous/Next chapter |
| ↑ / ↓ | Scroll up/down |
| b | Toggle bookmarks panel |
| h | Highlight selected verse |
| s | Focus search |
| t | Toggle theme |
| ? | Show keyboard help |
| Esc | Close modal |
| Home / End | Scroll to start/end |
| + / - / 0 | Font size increase/decrease/reset |

#### ShareCard
**Selector:** `app-share-card`
**Inputs:** `isVisible`, `verseText`, `reference`
**Outputs:** `closed`

Uses HTML5 Canvas API to generate shareable verse images. 6 themes: parchment, midnight, nature, sunset, ocean, royal. Download as PNG or copy to clipboard.

#### VerseComparison
**Selector:** `app-verse-comparison`
**Inputs:** `isVisible`, `verseId`, `reference`
**Outputs:** `closed`
**Services:** `BibleApiService`

Loads the same verse from multiple Bible translations side-by-side. Pre-selects popular Bibles (KJV, ASV, WEB).

#### PwaInstallPrompt
**Selector:** `app-pwa-install-prompt`

Listens for the browser's `beforeinstallprompt` event. Shows "Install as app" banner. 30-day cool-off after dismiss. Auto-hides when app is already installed (standalone mode).

#### OfflineIndicator
**Selector:** `app-offline-indicator`
**Services:** `OfflineCacheService`

Red banner shown when offline: "You're currently offline. X chapters available offline."

#### SwipeNavigation
**Selector:** `app-swipe-navigation`
**Outputs:** `swipeLeft`, `swipeRight`

Wraps content with `<ng-content>` projection. Detects horizontal swipes (80px threshold) while ignoring vertical scrolling (60px max Y delta). Shows edge indicators during swipe. Touch handlers run outside Angular zone for performance. Hidden on non-touch devices via CSS media query.

#### MobileBottomNav
**Selector:** `app-mobile-bottom-nav`
**Inputs:** `hasChapter`, `isFullscreen`
**Outputs:** `previousChapter`, `nextChapter`, `toggleFullscreen`, `openBookmarks`, `openSearch`

Fixed bottom navigation bar with 5 buttons: Prev, Search, Focus (fullscreen), Saved, Next. Only visible on screens ≤768px (controlled via CSS `:host { display: none }` + media query). Supports `env(safe-area-inset-bottom)` for notched phones.

---

## Services Reference

### BibleApiService
**Location:** `core/services/bible-api.service.ts`
**Purpose:** All HTTP calls to scripture.api.bible

| Method | Returns | Description |
|--------|---------|-------------|
| `getBibles(lang)` | `Observable<ApiResponse<Bible[]>>` | List Bible translations |
| `getBooks(bibleId)` | `Observable<ApiResponse<Book[]>>` | Books for a Bible |
| `getChapters(bibleId, bookId)` | `Observable<ApiResponse<Chapter[]>>` | Chapters for a book |
| `getChapterVerses(bibleId, chapterId)` | `Observable<ApiResponse<ChapterData>>` | Verse HTML content |
| `getVerseText(bibleId, verseId)` | `Observable<ApiResponse<ChapterData>>` | Single verse text |
| `searchBible(bibleId, query)` | `Observable<ApiResponse<SearchData>>` | Search results |
| `getAudioBibles(lang)` | `Observable<ApiResponse<AudioBible[]>>` | Audio Bible list |
| `getAudioChapter(audioBibleId, chapterId)` | `Observable<ApiResponse<AudioChapter>>` | Audio URL |

**Features:** Exponential backoff retry (3 attempts: 1s → 2s → 4s), user-friendly error messages.

### BibleStateService
**Location:** `core/services/bible-state.service.ts`
**Purpose:** Centralized reactive state management

| Observable | Type | Description |
|-----------|------|-------------|
| `selectedBibleId$` | `string \| null` | Currently selected Bible |
| `selectedBookId$` | `string \| null` | Currently selected book |
| `selectedChapterId$` | `string \| null` | Currently selected chapter |
| `currentVerseContent$` | `string \| null` | HTML content of verses |
| `highlightedVerseId$` | `string \| null` | Verse to highlight/scroll to |
| `isLoading$` | `boolean` | Loading state |
| `error$` | `string \| null` | Error message |

**Cascade behavior:** Setting a Bible resets book → chapter → verses. Setting a book resets chapter → verses.

### UserDataService
**Location:** `core/services/user-data.service.ts`
**Purpose:** All user data with localStorage persistence

**10 localStorage keys:**
`bible_app_bookmarks`, `bible_app_collections`, `bible_app_highlights`, `bible_app_notes`, `bible_app_history`, `bible_app_votd`, `bible_app_preferences`, `bible_app_reading_plans`, `bible_app_search_history`, `bible_app_reading_progress`

**10 observable streams:** `bookmarks$`, `collections$`, `highlights$`, `notes$`, `history$`, `votd$`, `preferences$`, `readingPlans$`, `searchHistory$`, `readingProgress$`

**Default preferences:**

```typescript
{
  fontSize: 100,
  fontFamily: 'serif',
  lineSpacing: 'normal',
  showVerseNumbers: true,
  continuousScrolling: false,
  autoPlayAudio: false,
  readingMode: 'normal',
  highContrastMode: false,
  reduceMotion: false,
  notificationsEnabled: false
}
```

### ThemeService
**Location:** `core/services/theme.service.ts`
**Observables:** `theme$` (light/dark), `readingMode$` (normal/sepia/night)
**Persistence:** `sacred-scrolls-theme`, `sacred-scrolls-reading-mode` in localStorage
**Feature:** Detects system preference via `prefers-color-scheme` media query on first visit.

### AudioService
**Location:** `core/services/audio.service.ts`
**Observables:** `isPlaying$`, `currentTime$`, `duration$`, `volume$`, `error$`, `isLoading$`
**Feature:** Wraps HTML5 Audio API. Progress updates every 100ms via RxJS interval.

### SearchService
**Location:** `core/services/search.service.ts`
**Observables:** `searchResults$`, `isLoading$`, `error$`, `lastQuery$`
**Feature:** Fuzzy matching option, result caching.

### KeyboardShortcutsService
**Location:** `core/services/keyboard-shortcuts.service.ts`
**Observables:** `action$` (emits shortcut action names), `helpVisible$`
**Feature:** Ignores shortcuts when typing in inputs. Runs outside Angular zone.

### ModalService
**Location:** `core/services/modal.service.ts`
**Modal types:** search, keyboardHelp, readingPlans, shareCard, verseComparison, bookmarks
**Feature:** Only one modal open at a time. Supports modal-specific data (share card text, comparison verse).

### OfflineCacheService
**Location:** `core/services/offline-cache.service.ts`
**Observables:** `isOnline$`, `cachedCount$`
**Storage:** IndexedDB database `sacred-scrolls-offline`, object store `chapters`
**Cache key format:** `${bibleId}:${chapterId}`

### CrossReferencesService
**Location:** `core/services/cross-references.service.ts`
**Data:** Curated cross-references for 30+ popular verses
**Relationship types:** quote, parallel, thematic, prophecy

---

## Models Reference

### API Data Models

```typescript
// api-response.model.ts
interface ApiResponse<T> { data: T; }

// bible.model.ts
interface Bible {
  id: string; name: string; abbreviation?: string;
  language?: { id: string; name: string };
}

// book.model.ts
interface Book {
  id: string; bibleId: string; name: string; abbreviation: string;
}

// chapter.model.ts
interface Chapter {
  id: string; bibleId: string; bookId: string; number: string;
}

// search.model.ts
interface SearchQuery { query: string; fuzzyMatch?: boolean; }
interface SearchResult { id: string; reference: string; text: string; chapterId?: string; }
```

### User Data Models

```typescript
// user-data.model.ts

interface Bookmark {
  id: string; bibleId: string; bookId: string; chapterId: string;
  verseId?: string; reference: string; text?: string;
  createdAt: number; collectionId?: string;
}

interface BookmarkCollection {
  id: string; name: string; color: string; icon: string; createdAt: number;
}

interface Highlight {
  id: string; bibleId: string; chapterId: string; verseId: string;
  color: HighlightColor; reference: string; createdAt: number;
}
type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink' | 'orange';

interface Note {
  id: string; bibleId: string; chapterId: string; verseId?: string;
  reference: string; content: string; createdAt: number; updatedAt: number;
}

interface ReadingHistoryEntry {
  id: string; bibleId: string; bibleName: string; bookId: string;
  bookName: string; chapterId: string; chapterNumber: string;
  reference: string; timestamp: number;
}

interface UserPreferences {
  fontSize: number; fontFamily: 'serif' | 'sans-serif' | 'dyslexia';
  lineSpacing: 'normal' | 'relaxed' | 'loose'; showVerseNumbers: boolean;
  continuousScrolling: boolean; autoPlayAudio: boolean;
  readingMode: 'normal' | 'sepia' | 'night';
  highContrastMode: boolean; reduceMotion: boolean; notificationsEnabled: boolean;
}

interface ReadingPlan {
  id: string; name: string; description: string;
  totalDays: number; readings: ReadingPlanDay[];
}
interface ReadingPlanDay {
  day: number; passages: string[]; completed: boolean; completedAt?: number;
}

interface UserReadingPlan {
  id: string; planId: string; planName: string;
  startDate: number; currentDay: number; completedDays: number[];
}

interface CrossReference {
  sourceVerseId: string; targetVerseId: string; targetReference: string;
  relationship: 'quote' | 'parallel' | 'thematic' | 'prophecy';
}

interface ReadingProgress {
  bibleId: string; chaptersRead: string[];
  totalChapters: number; lastUpdated: number;
}

interface VerseOfTheDay {
  bibleId: string; verseId: string; reference: string;
  text: string; date: string; // YYYY-MM-DD
}

interface SearchHistoryEntry {
  query: string; timestamp: number; resultsCount: number;
}
```

---

## Styling Architecture

### Global CSS Variables (styles.css)

The app uses CSS custom properties for theming. Both light and dark palettes are defined:

```css
/* Light mode (default) */
:root, body.light-mode {
  --parchment: #f9f3e8;       /* Page background */
  --ink-black: #1a1410;       /* Text color */
  --ravenclaw-blue: #0e1a40;  /* Primary accent */
  --bronze: #cd7f32;          /* Secondary accent */
  --gold: #ffd700;            /* Highlight accent */
  --panel-bg: #f9f3e8;        /* Panel backgrounds */
  --panel-border: var(--bronze);
}

/* Dark mode - toggled via ThemeService adding class to <body> */
body.dark-mode {
  --parchment: #1e2433;
  --ink-black: #f0ebe3;
  --ravenclaw-blue: #a8c4e8;
  --bronze: #e8a855;
  --panel-bg: #1e2433;
  --panel-border: var(--light-blue);
}
```

### How Theme Switching Works

```
User clicks theme toggle
    ↓
Settings.toggleTheme() → ThemeService.toggleTheme()
    ↓
ThemeService:
  1. Updates BehaviorSubject: themeSubject.next('dark')
  2. Uses Angular Renderer2 to toggle CSS class on <body>:
     document.body.classList.add('dark-mode')
  3. Saves to localStorage: 'sacred-scrolls-theme' = 'dark'
    ↓
CSS automatically applies:
  - body.dark-mode { --parchment: #1e2433; --ink-black: #f0ebe3; ... }
  - All components using var(--parchment) etc. instantly update
  - Components with :host-context(body.dark-mode) selectors override further
```

### Component CSS Scoping

Each component's CSS is **scoped** - styles don't leak to other components:

```css
/* In settings.css - ONLY affects settings component's HTML */
.settings-dropdown { ... }

/* In verse-display.css - ONLY affects verse-display component's HTML */
.settings-dropdown { /* This is a different .settings-dropdown! Won't conflict */ }
```

**Special selectors:**

| Selector | Purpose |
|----------|---------|
| `:host` | Styles the component element itself |
| `:host-context(body.dark-mode)` | Applies when ancestor has `.dark-mode` class |
| `:deep()` or `::ng-deep` | Pierces into `innerHTML` content (e.g., API-rendered verse HTML) |

### Responsive Design Pattern

All components follow a mobile-first approach:

```css
/* Base: works on all screens */
.verse-content {
  padding: 50px;
  font-size: 1.18rem;
}

/* Tablet and below */
@media (max-width: 768px) {
  .verse-content {
    padding: 20px;
    font-size: 1rem;
  }
}

/* Phone */
@media (max-width: 480px) {
  .verse-content {
    padding: 15px;
  }
}
```

---

## How Everything Connects

### Example: User Selects a Chapter and Reads

```
1. SelectionPanel: User picks "Genesis" then "Chapter 1"
   └─→ onChapterChange() → BibleStateService.setSelectedChapterId("GEN.1")

2. BibleReader: Subscribes to selectedChapterId$, detects change
   └─→ loadChapterVerses("GEN.1")
       ├─→ BibleStateService.setLoading(true)
       └─→ BibleApiService.getChapterVerses(bibleId, "GEN.1")

3. API Interceptor: Clones request, adds api-key header
   └─→ Request: GET https://api.scripture.api.bible/v1/bibles/{id}/chapters/GEN.1
       Headers: { api-key: "ba3c...", Accept: "*/*" }

4. On success:
   ├─→ BibleStateService.setCurrentVerseContent(htmlContent)
   ├─→ BibleStateService.setLoading(false)
   ├─→ OfflineCacheService.cacheChapter(bibleId, "GEN.1", content, reference)
   └─→ UserDataService.addHistoryEntry({ chapterId: "GEN.1", ... })
       └─→ UserDataService.markChapterAsRead(bibleId, "GEN.1")

5. On failure (offline):
   └─→ OfflineCacheService.getCachedChapter(bibleId, "GEN.1")
       ├─→ If cached: Show cached content
       └─→ If not cached: Show error message

6. VerseDisplay: Subscribes to currentVerseContent$
   └─→ Sanitizes HTML → renders via [innerHTML]
       └─→ CSS styles the :deep(.v) verse numbers, :deep(h3) headings
```

### Example: User Bookmarks a Verse

```
1. User clicks verse number (.v element) in VerseDisplay
   └─→ VerseDisplay detects click, shows VerseToolbar at click position

2. User clicks bookmark icon in VerseToolbar
   └─→ VerseToolbar.toggleBookmark()
       └─→ UserDataService.addBookmark({
              bibleId: "KJV",
              bookId: "GEN",
              chapterId: "GEN.1",
              verseId: "GEN.1.1",
              reference: "Genesis 1:1",
              text: "In the beginning..."
            })

3. UserDataService:
   ├─→ Generates ID: "1706789456-a7x9bc3"
   ├─→ Adds createdAt timestamp
   ├─→ bookmarksSubject.next([...existing, newBookmark])
   └─→ localStorage.setItem("bible_app_bookmarks", JSON.stringify(bookmarks))

4. Reactive updates (all happen automatically):
   ├─→ VerseToolbar: isBookmarked flips to true, icon fills
   ├─→ BookmarksPanel: Shows new bookmark in list
   └─→ Settings: Bookmark count increments
```

### Example: Keyboard Shortcut Flow

```
1. User presses "b" key
   └─→ KeyboardShortcutsService: keydown listener (running outside NgZone)
       ├─→ Checks: not in input/textarea? ✓
       ├─→ Looks up "b" → action: "toggleBookmarks"
       └─→ actionSubject.next("toggleBookmarks")

2. BibleReader: Subscribes to action$
   └─→ handleShortcut("toggleBookmarks")
       └─→ openBookmarksPanel()
           └─→ bookmarksPanel.open()

3. BookmarksPanel: isVisible = true
   └─→ Template renders, CSS animates slide-in
```

### Example: Swipe Navigation on Mobile

```
1. User touches screen and drags right
   └─→ SwipeNavigation.onTouchStart(e): Records startX, startY

2. User drags finger
   └─→ SwipeNavigation.onTouchMove(e): (runs outside NgZone for performance)
       ├─→ Calculates deltaX, deltaY
       ├─→ If deltaY > 60px: Abort (user is scrolling vertically)
       ├─→ Sets swipeIndicator = 'right', updates swipeProgress
       └─→ CSS shows edge indicator with opacity based on progress

3. User lifts finger
   └─→ SwipeNavigation.onTouchEnd(e):
       ├─→ If deltaX > 80px threshold: swipeRight.emit()
       │   └─→ BibleReader.navigateToPreviousChapter()
       └─→ Reset swipeIndicator, swipeProgress
```

---

## Features Deep Dive

### PWA & Offline Support

**Three layers work together:**

1. **Service Worker** (`ngsw-config.json`): Caches app shell (HTML, CSS, JS) and API responses
   - App files: prefetch (always available)
   - Assets: lazy cache
   - API calls: freshness strategy (7-day cache), falls back to cache when offline
   - Content: performance strategy (30-day cache)

2. **OfflineCacheService** (IndexedDB): Stores full chapter HTML for offline reading
   - Caches every chapter the user reads
   - Falls back automatically when API fails
   - Tracks online/offline status via browser events

3. **PwaInstallPrompt** component: Prompts users to install the app

### Reading Plans Data

All 5 plans use real Bible chapter IDs (e.g., `GEN.1`, `PSA.23`, `MAT.1`):

- **Bible in a Year:** Distributes 929 OT + 260 NT chapters across 365 days, mixing both daily
- **NT in 90 Days:** 260 chapters ÷ 90 = ~3 chapters/day
- **Psalms in 30 Days:** 150 psalms ÷ 30 = 5/day
- **Gospels in 30 Days:** 89 chapters (MAT 28 + MRK 16 + LUK 24 + JHN 21) ÷ 30 = ~3/day
- **Proverbs in 31 Days:** 1 chapter/day

### Fullscreen Reading Mode

Toggle via mobile bottom nav "Focus" button or keyboard:
- Hides: header, VOTD, history, progress, selection panel, search bar, cross-references
- Shows: only verse content (with swipe navigation), audio player, mobile nav
- CSS: `.bible-reader-container.fullscreen-reading { max-width: 100%; padding: 8px 16px; }`

---

## Common Patterns

### RxJS Observables (the $ convention)

Properties ending with `$` are observable streams:

```typescript
// In a service - creating a stream
private _isLoading = new BehaviorSubject<boolean>(false);
isLoading$ = this._isLoading.asObservable();  // Read-only version

// In a component template - consuming a stream
@if (isLoading$ | async) {
  <div class="loading-indicator">Loading...</div>
}

// The "async" pipe subscribes, gets the latest value, and auto-unsubscribes
```

### @Input() and @Output()

```typescript
// CHILD component
@Input() hasChapter = false;                        // Data IN from parent
@Output() nextChapter = new EventEmitter<void>();   // Events OUT to parent

// PARENT template
<app-mobile-bottom-nav
  [hasChapter]="hasChapter"          <!-- Passes data DOWN -->
  (nextChapter)="navigateToNextChapter()"  <!-- Listens to events UP -->
></app-mobile-bottom-nav>
```

### Dependency Injection

```typescript
// Services are "injected" - Angular creates and provides them automatically
constructor(
  private bibleApiService: BibleApiService,
  private stateService: BibleStateService,
  private userDataService: UserDataService,
  private offlineCacheService: OfflineCacheService
) {}
```

### ChangeDetectionStrategy.OnPush

Most components use `OnPush` for performance - Angular only checks for changes when:
- An `@Input()` reference changes
- An event handler fires
- An observable emits (via `async` pipe)

### Lifecycle Hooks

```typescript
ngOnInit(): void {
  this.loadData();  // Called once when component initializes
}

ngOnChanges(changes: SimpleChanges): void {
  // Called when @Input() values change
  if (changes['chapterId']) {
    this.loadReferences();
  }
}

ngOnDestroy(): void {
  this.destroy$.next();  // Clean up subscriptions
}
```

---

## Quick Reference

### File Extensions

| Extension | Purpose |
|-----------|---------|
| `.ts` | TypeScript code (logic, services, models) |
| `.html` | Angular HTML templates (structure + bindings) |
| `.css` | Scoped component styles |
| `.spec.ts` | Unit test files (Vitest framework) |

### npm Scripts

| Command | What It Does |
|---------|-------------|
| `npm start` | Runs dev server at localhost:4200 |
| `npm run build` | Production build to `dist/` |
| `npm test` | Runs 94 unit tests via Vitest |

### Test Coverage

| Test File | Tests | Covers |
|-----------|-------|--------|
| `app.spec.ts` | 2 | Root component creation |
| `bible-state.service.spec.ts` | 19 | State management, cascade resets |
| `user-data.service.spec.ts` | 48 | All CRUD operations, preferences, export/import |
| `reading-plans.data.spec.ts` | 25 | All 5 plans, chapter coverage, data integrity |

---

## Getting Help

- **Angular Docs:** https://angular.dev
- **TypeScript Docs:** https://www.typescriptlang.org/docs/
- **RxJS Docs:** https://rxjs.dev/guide/overview
- **API.Bible Docs:** https://docs.api.bible

---

*This guide documents The Sacred Scrolls Bible App*
*Last updated: January 2026*
