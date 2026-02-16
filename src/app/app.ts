/**
 * ✦✧✦ THE SACRED SCROLLS - BIBLE READER APPLICATION (ANGULAR VERSION) ✦✧✦
 *
 * "Wit beyond measure is man's greatest treasure." - Rowena Ravenclaw
 *
 * This is the Angular implementation of the Bible Reader application,
 * styled with the wisdom and elegance of Ravenclaw colors.
 *
 * ARCHITECTURE:
 * - Angular 19 Standalone Component
 * - Component-based architecture with reactive state management
 * - RxJS for reactive data flow
 * - TypeScript for type safety
 * - Ravenclaw themed UI (Blue, Bronze, Silver) with starry animations
 *
 * FEATURES:
 * 🦅 Bible/Book/Chapter cascading selection
 * 🦅 Verse display with beautiful parchment-styled formatting
 * 🦅 Advanced search with fuzzy matching
 * 🦅 Audio Bible playback
 * 🦅 Ravenclaw themed UI - Intelligence meets faith
 * 🦅 Verse highlighting and navigation
 * 🦅 Deep linking support with query parameters
 */

import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
  standalone: true
})
export class App implements OnInit {
  protected readonly title = 'The Sacred Scrolls';

  ngOnInit() {
    console.log('%c' + `
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║         ✦✧✦ THE SACRED SCROLLS ✦✧✦                       ║
║         Bible Reader of Wisdom & Knowledge (Angular)     ║
║                                                           ║
║   "Wit beyond measure is man's greatest treasure."       ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
`, 'color: #76a5c7; font-family: monospace; font-size: 12px; font-weight: bold;');

    console.log('%c🦅 Welcome to The Sacred Scrolls (Angular Edition)! 🦅',
      'color: #76a5c7; font-size: 18px; font-weight: bold;');
  }
}
