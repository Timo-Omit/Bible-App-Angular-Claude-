import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl } from '@angular/forms';

import { SearchQuery } from '../../../../models';

/**
 * Search Bar Component
 * Provides search input with fuzzy matching option
 *
 * Features:
 * - Reactive form for search query
 * - Fuzzy matching toggle
 * - Filter by current selection option
 * - Enter key support
 * - Disabled state when no Bible selected
 */
@Component({
  selector: 'app-search-bar',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
  standalone: true
})
export class SearchBar implements OnInit {

  @Input() disabled: boolean = false;
  @Output() searchRequested = new EventEmitter<SearchQuery>();

  searchForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      query: new FormControl(''),
      fuzzyMatch: new FormControl(false),
      filterBySelection: new FormControl(false)
    });
  }

  /**
   * Handle search form submission
   */
  onSearch(): void {
    const query = this.searchForm.get('query')?.value?.trim();

    if (!query) {
      return;
    }

    const searchQuery: SearchQuery = {
      query: query,
      fuzzyMatch: this.searchForm.get('fuzzyMatch')?.value || false,
      filterBySelection: this.searchForm.get('filterBySelection')?.value || false
    };

    this.searchRequested.emit(searchQuery);
  }

  /**
   * Handle Enter key press in search input
   */
  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.onSearch();
    }
  }

  /**
   * Clear search input
   */
  clearSearch(): void {
    this.searchForm.reset({
      query: '',
      fuzzyMatch: false,
      filterBySelection: false
    });
  }
}
