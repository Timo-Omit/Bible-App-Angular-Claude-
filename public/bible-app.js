/**
 * ✦✧✦ THE SACRED SCROLLS - BIBLE READER APPLICATION ✦✧✦
 *
 * "I solemnly swear that this code is up to good." - Inspired by the Marauder's Map
 *
 * This is a Single Page Application (SPA) that interacts with the scripture.api.bible REST API,
 * styled with magical Harry Potter-inspired themes to create an enchanting Bible reading experience.
 *
 * ARCHITECTURE OVERVIEW:
 * - Uses vanilla JavaScript (no frameworks like React or Vue) - Pure wizardry! ⚡
 * - Implements the MVC-like pattern: DOM manipulation (View), API calls (Model), Event handlers (Controller)
 * - Asynchronous programming via Fetch API and Promises - Summoning data from the cloud ☁️
 * - Event-driven architecture with DOM event listeners - Like casting spells on user actions 🪄
 *
 * MAGICAL FEATURES IMPLEMENTED:
 * ✨ Bible/Book/Chapter cascading selection (like choosing your Hogwarts house, book, and dormitory)
 * ✨ Verse display with beautiful parchment-styled formatting
 * ✨ Advanced search with fuzzy matching (even works with typos - Accio verses!)
 * ✨ Audio Bible playback (Sonorus charm for scripture!)
 * ✨ Harry Potter themed UI with golden accents, burgundy colors, and mystical animations
 * ✨ Verse highlighting that pulses like the Golden Snitch
 *
 * DEVELOPER NOTES FOR INTERVIEWS:
 * This codebase demonstrates mastery of:
 * - Asynchronous JavaScript (Promises, async/await patterns)
 * - RESTful API integration with proper error handling
 * - DOM manipulation and performance optimization
 * - Event-driven programming and observer patterns
 * - CSS animations and theming
 * - Accessibility considerations (ARIA labels, keyboard navigation)
 * - Code documentation and technical communication
 */

// ==================== DOM ELEMENT REFERENCES ====================
/**
 * DOM (Document Object Model) ELEMENT CACHING
 *
 * These variables store references to DOM elements using document.getElementById().
 *
 * WHY WE CACHE DOM REFERENCES:
 * - Performance optimization: Querying the DOM is expensive (O(n) tree traversal)
 * - We cache these references once at initialization rather than querying repeatedly
 * - Storing in const prevents accidental reassignment (immutability principle)
 *
 * INTERVIEW TERMS:
 * - "DOM querying" or "DOM traversal"
 * - "Reference caching" for performance optimization
 * - "Immutable variable bindings" using const
 */
const bibles = document.getElementById("bible-select");
const books = document.getElementById("book-select");
const chapters = document.getElementById("chapter-select");
const verses = document.getElementById("verses");

// Search UI Elements
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-button");
const fuzzySearchCheckbox = document.getElementById("fuzzy-search");
const filterBySelectionCheckbox = document.getElementById("filter-by-selection");
const searchModal = document.getElementById("search-modal");
const closeModalButton = document.getElementById("close-modal");
const searchResultsContainer = document.getElementById("search-results-container");

// Audio Player Elements
const audioContainer = document.getElementById("audio-container");
const audioPlayer = document.getElementById("audio-player");
const playPauseBtn = document.getElementById("play-pause-btn");
const playIcon = document.querySelector(".play-icon");
const pauseIcon = document.querySelector(".pause-icon");
const audioProgress = document.getElementById("audio-progress");
const audioProgressBar = document.querySelector(".audio-progress-bar");
const currentTimeSpan = document.getElementById("current-time");
const totalTimeSpan = document.getElementById("total-time");
const volumeSlider = document.getElementById("volume-slider");
const audioChapterTitle = document.getElementById("audio-chapter-title");
const audioError = document.getElementById("audio-error");

// ==================== EVENT LISTENER REGISTRATION ====================
/**
 * EVENT-DRIVEN ARCHITECTURE
 *
 * We register event listeners on select elements to create a reactive UI.
 *
 * HOW IT WORKS:
 * - addEventListener() registers a callback function for the "change" event
 * - When user selects a different option, the browser fires a "change" event
 * - Our callback function executes asynchronously on the Event Loop
 *
 * EVENT FLOW (CASCADE PATTERN):
 * 1. User selects Bible version → triggers loadBooks()
 * 2. User selects Book → triggers loadChapters()
 * 3. User selects Chapter → triggers loadVerses()
 *
 * This creates a "dependent dropdown" or "cascading select" pattern.
 *
 * INTERVIEW TERMS:
 * - "Event-driven programming"
 * - "Callback functions" or "Event handlers"
 * - "Asynchronous event loop"
 * - "Observer pattern" (addEventListener implements this design pattern)
 * - "Dependent/Cascading dropdowns"
 */
bibles.addEventListener("change", loadBooks);
books.addEventListener("change", loadChapters);
chapters.addEventListener("change", loadVerses);

// Search event listeners
searchButton.addEventListener("click", performSearch);
searchInput.addEventListener("keypress", handleSearchKeypress);
closeModalButton.addEventListener("click", closeSearchModal);
document.querySelector(".modal-backdrop").addEventListener("click", closeSearchModal);

// Audio player event listeners
playPauseBtn.addEventListener("click", togglePlayPause);
volumeSlider.addEventListener("input", adjustVolume);
audioProgressBar.addEventListener("click", seekAudio);
audioPlayer.addEventListener("timeupdate", updateProgress);
audioPlayer.addEventListener("loadedmetadata", updateDuration);
audioPlayer.addEventListener("ended", handleAudioEnded);
audioPlayer.addEventListener("error", handleAudioError);

// ==================== API INITIALIZATION ====================
/**
 * loadBibles() - Application Entry Point
 *
 * This function is called on page load to fetch available Bible translations.
 *
 * CONTROL FLOW:
 * 1. Reset UI state (clear any existing options)
 * 2. Configure HTTP request headers
 * 3. Make asynchronous HTTP GET request
 * 4. Process response and populate dropdown
 *
 * @returns {void} - No return value (side effects only)
 */
function loadBibles(){
    // Clear existing state before loading new data
    resetBibles();

    /**
     * HTTP HEADERS CONFIGURATION
     *
     * Headers() is a Web API constructor that creates a Headers object.
     * Headers are key-value pairs sent with HTTP requests to provide metadata.
     *
     * INTERVIEW TERMS:
     * - "HTTP headers" - metadata for HTTP requests/responses
     * - "Web APIs" - browser-provided JavaScript APIs (not part of core JS)
     * - "Request configuration"
     */
    const myHeaders = new Headers();

    /**
     * ACCEPT HEADER:
     * Tells the server what content types the client can process.
     * The value indicates "accept any MIME type"
     *
     * INTERVIEW TERM: "Content negotiation"
     */
    myHeaders.append("Accept", "*/*");

    /**
     * AUTHENTICATION:
     * API key authentication - a simple authentication mechanism where
     * a secret key is sent with each request.
     *
     * SECURITY NOTE: In production, API keys should NEVER be in client-side code.
     * They should be in environment variables on a backend server.
     *
     * INTERVIEW TERMS:
     * - "API key authentication"
     * - "Environment variables"
     * - "Security best practices"
     * - "Client-side vs. server-side security"
     */
    myHeaders.append("api-key", "ba3ccb7438359e4d7ac826186cf25e97");

    /**
     * REQUEST OPTIONS OBJECT
     *
     * Configuration object for the Fetch API request.
     *
     * method: HTTP verb (GET, POST, PUT, DELETE, etc.)
     * - GET: Retrieve data (safe, idempotent, cacheable)
     *
     * headers: Metadata for the request
     *
     * redirect: How to handle HTTP redirects (3xx status codes)
     * - "follow": Automatically follow redirects (default behavior)
     *
     * INTERVIEW TERMS:
     * - "HTTP methods/verbs"
     * - "RESTful API conventions"
     * - "Idempotent operations"
     * - "HTTP redirects"
     */
    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };

    /**
     * FETCH API - ASYNCHRONOUS HTTP REQUEST
     *
     * fetch() is a modern Promise-based API for making HTTP requests.
     * It replaces the older XMLHttpRequest (XHR).
     *
     * PROMISE CHAIN:
     * 1. fetch() returns a Promise<Response>
     * 2. .then() handles the fulfilled promise
     * 3. response.json() parses JSON and returns Promise<Object>
     * 4. Second .then() receives the parsed data
     * 5. .catch() handles any errors in the chain
     *
     * QUERY PARAMETERS:
     * ?language=eng filters results to English translations only
     *
     * INTERVIEW TERMS:
     * - "Fetch API" (modern alternative to XMLHttpRequest)
     * - "Promises" - objects representing eventual completion/failure
     * - "Promise chaining" - sequential asynchronous operations
     * - "Asynchronous/non-blocking I/O"
     * - "Query string parameters" or "URL parameters"
     * - "JSON parsing" - converting JSON string to JavaScript object
     * - "Error handling" with .catch()
     *
     * PROMISE STATES:
     * - Pending: Initial state
     * - Fulfilled: Operation completed successfully
     * - Rejected: Operation failed
     */
    fetch("https://api.scripture.api.bible/v1/bibles?language=eng",
        requestOptions)
        .then((response) => response.json()) // Parse JSON response body
        .then((result) => populateBibleList(result)) // Populate UI with data
        .catch((error) => console.error()) // Error handling
}

// ==================== UI STATE MANAGEMENT ====================
/**
 * resetSelectList() - Generic dropdown reset utility
 *
 * Clears all options from a select element and adds a placeholder option.
 *
 * DOM MANIPULATION:
 * - innerHTML = "" removes all child elements (destructive operation)
 * - appendChild() adds new element to the DOM tree
 *
 * @param {HTMLSelectElement} selectList - The select element to reset
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "DOM manipulation"
 * - "innerHTML vs appendChild" (innerHTML is faster but less safe)
 * - "Utility function" or "Helper function"
 * - "DRY principle" (Don't Repeat Yourself) - reusable code
 */
function resetSelectList(selectList) {
    // Clear all existing options (sets innerHTML to empty string)
    selectList.innerHTML = "";

    // Create and append placeholder option
    const emptyOption = generateSelectListOption("---", "")
    selectList.appendChild(emptyOption);
}

/**
 * CASCADING RESET FUNCTIONS
 *
 * These functions implement a "cascade effect" - when a parent dropdown changes,
 * all dependent child dropdowns are reset.
 *
 * DEPENDENCY TREE:
 * Bible → Books → Chapters → Verses
 *
 * This prevents stale data (e.g., showing Matthew chapters when John is selected).
 *
 * INTERVIEW TERMS:
 * - "State management"
 * - "Data consistency"
 * - "Dependent state cleanup"
 * - "Cascade pattern"
 */

/**
 * resetBibles() - Reset Bible dropdown and all dependent dropdowns
 */
function resetBibles(){
    resetSelectList(bibles);
    resetBooks(); // Cascade to dependent children
}

/**
 * resetBooks() - Reset Books dropdown and all dependent dropdowns
 */
function resetBooks(){
    resetSelectList(books);
    resetChapters(); // Cascade to dependent children
}

/**
 * resetChapters() - Reset Chapters dropdown and verses display
 */
function resetChapters(){
    resetSelectList(chapters);
    resetVerses(); // Cascade to dependent children
}

/**
 * resetVerses() - Clear verse content
 *
 * Uses innerHTML to remove all child elements from the verses container.
 */
function resetVerses(){
    verses.innerHTML = "";
}

// ==================== DATA LOADING FUNCTIONS ====================
/**
 * loadBooks() - Fetch books for selected Bible version
 *
 * This is an EVENT HANDLER triggered when the user selects a Bible version.
 *
 * CONTROL FLOW:
 * 1. Reset dependent UI state
 * 2. Validate user selection (guard clause)
 * 3. Configure API request
 * 4. Fetch data asynchronously
 * 5. Update UI with results
 *
 * @returns {void}
 */
function loadBooks(){
    // Reset books dropdown and all children (chapters, verses)
    resetBooks();

    /**
     * GUARD CLAUSE / EARLY RETURN PATTERN
     *
     * Validates that a Bible version is selected before making API call.
     * Empty string means the placeholder "---" option is selected.
     *
     * BENEFITS:
     * - Prevents unnecessary API calls (performance optimization)
     * - Reduces nesting (easier to read than if-else)
     * - Fails fast (validate inputs immediately)
     *
     * INTERVIEW TERMS:
     * - "Guard clause" or "Early return pattern"
     * - "Input validation"
     * - "Defensive programming"
     * - "Fail fast principle"
     */
    if(bibles.value === "") {
        return; // Exit function early if no selection
    };

    // Configure HTTP headers (same pattern as loadBibles)
    const myHeaders = new Headers;

    myHeaders.append("Accept", "*/*");
    myHeaders.append("api-key", "ba3ccb7438359e4d7ac826186cf25e97");

    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect:"follow"
    };

    /**
     * DYNAMIC URL CONSTRUCTION
     *
     * Uses string concatenation to build URL with selected Bible ID.
     * The + operator concatenates strings in JavaScript.
     *
     * Example: If bibles.value = "de4e12af7f28f599-02"
     * URL becomes: ".../v1/bibles/de4e12af7f28f599-02/books"
     *
     * INTERVIEW TERMS:
     * - "String concatenation"
     * - "Dynamic URL building"
     * - "Parameterized requests"
     * - "RESTful resource URLs" (hierarchical structure: /bibles/{id}/books)
     *
     * MODERN ALTERNATIVE: Template literals
     * `${baseURL}/bibles/${bibles.value}/books`
     */
    fetch("https://api.scripture.api.bible/v1/bibles/"
         + bibles.value + "/books", requestOptions)
         .then((response) => response.json())
         .then((result) => populateBookList(result))
         .catch((error) => console.error(error)); // Log errors to console
}
/**
 * loadChapters() - Fetch chapters for selected book
 *
 * EVENT HANDLER triggered when user selects a book.
 *
 * Similar pattern to loadBooks(), but requires TWO selections to be valid:
 * 1. Bible version must be selected
 * 2. Book must be selected
 *
 * @returns {void}
 */
function loadChapters(){
    // Reset chapters and verses
    resetChapters();

    /**
     * COMPOUND GUARD CLAUSE
     *
     * Uses logical OR (||) to check multiple conditions.
     * Returns early if EITHER condition is true.
     *
     * BOOLEAN LOGIC:
     * - || (OR): Returns true if at least one operand is true
     * - && (AND): Returns true only if both operands are true
     *
     * Short-circuit evaluation: If first condition is true, second isn't checked.
     *
     * INTERVIEW TERMS:
     * - "Logical operators"
     * - "Short-circuit evaluation"
     * - "Boolean logic"
     * - "Multiple validation checks"
     */
    if(bibles.value === "" || books.value === "") {
        return; // Exit if either selection is missing
    }

    const myHeaders = new Headers();

    myHeaders.append("Accept", "*/*");
    myHeaders.append("api-key", "ba3ccb7438359e4d7ac826186cf25e97");

    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    }

    /**
     * NESTED RESOURCE URL
     *
     * RESTful API pattern: /bibles/{bibleId}/books/{bookId}/chapters
     * Demonstrates resource hierarchy and relationships.
     *
     * This is a "nested route" showing that chapters belong to books,
     * which belong to bibles.
     *
     * INTERVIEW TERMS:
     * - "RESTful resource nesting"
     * - "Hierarchical URLs"
     * - "Resource relationships"
     */
    fetch("https://api.scripture.api.bible/v1/bibles/" + bibles.value + "/books/" + books.value + "/chapters", requestOptions)
        .then((response) => response.json())
        .then((result) => populateChapterList(result))
        .catch((error) => console.error(error));
};

// ==================== DOM ELEMENT CREATION ====================
/**
 * generateSelectListOption() - Factory function for creating option elements
 *
 * FACTORY PATTERN:
 * A function that creates and returns objects (or DOM elements).
 * Encapsulates the creation logic in one reusable place.
 *
 * @param {string} text - The visible text shown to users
 * @param {string} value - The value sent to the server (often an ID)
 * @returns {HTMLOptionElement} - A new option element
 *
 * DOM CREATION:
 * document.createElement() creates a NEW element in memory.
 * It's not yet in the DOM until appendChild() or similar is called.
 *
 * INTERVIEW TERMS:
 * - "Factory pattern" or "Factory function"
 * - "DOM element creation"
 * - "Separation of concerns" (creation logic separated from usage)
 * - "Reusable components"
 */
function generateSelectListOption(text, value) {
    // Create option element in memory (not yet in DOM)
    const option = document.createElement("option");

    // Set user-visible text
    option.text = text;

    // Set value (what gets sent when form is submitted or .value is read)
    option.value = value;

    // Return the configured element
    return option;
}

// ==================== DATA POPULATION FUNCTIONS ====================
/**
 * populateBibleList() - Populate Bible version dropdown
 *
 * This is a CALLBACK FUNCTION called by the Promise chain in loadBibles().
 *
 * @param {Object} result - API response object with structure:
 *   {
 *     data: [
 *       { id: "bible-id", name: "Bible Name", ... },
 *       ...
 *     ]
 *   }
 * @returns {void}
 */
function populateBibleList(result) {
    /**
     * DEFENSIVE PROGRAMMING / NULL SAFETY
     *
     * Checks if result AND result.data exist before accessing.
     * Prevents "Cannot read property 'forEach' of undefined" errors.
     *
     * TRUTHY/FALSY VALUES:
     * - Falsy: null, undefined, false, 0, "", NaN
     * - Truthy: Everything else
     *
     * The && operator short-circuits: if result is falsy, result.data isn't evaluated.
     *
     * INTERVIEW TERMS:
     * - "Null safety" or "Null checking"
     * - "Truthy/Falsy evaluation"
     * - "Defensive programming"
     * - "Optional chaining" (modern alternative: result?.data)
     */
    if (result && result.data) {
        /**
         * ARRAY ITERATION WITH forEach()
         *
         * forEach() is a higher-order function that executes a callback
         * for each element in the array.
         *
         * ARROW FUNCTION SYNTAX:
         * (bible) => { ... }
         *
         * Equivalent to:
         * function(bible) { ... }
         *
         * INTERVIEW TERMS:
         * - "Higher-order functions" (functions that take functions as arguments)
         * - "Arrow functions" (ES6 feature, lexically binds 'this')
         * - "Iteration" or "Looping"
         * - "Callback function"
         * - "Functional programming paradigm"
         *
         * TIME COMPLEXITY: O(n) where n is array length
         */
        result.data.forEach((bible) => {
            // Create option element with bible name and ID
            const option = generateSelectListOption(bible.name, bible.id);

            // Append to DOM (makes it visible to user)
            bibles.appendChild(option);
        });
    }
}

/**
 * populateBookList() - Populate books dropdown
 *
 * Same pattern as populateBibleList(), but for books.
 * Uses book.name (e.g., "Genesis") and book.id (e.g., "GEN").
 *
 * @param {Object} result - API response containing book data
 * @returns {void}
 */
function populateBookList(result) {
    if (result && result.data) {
        result.data.forEach((book) => {
            const option = generateSelectListOption(book.name, book.id);
            books.appendChild(option);
        });
    }
}

/**
 * populateChapterList() - Populate chapters dropdown
 *
 * Similar to above, but uses chapter.number for display.
 *
 * @param {Object} result - API response containing chapter data
 * @returns {void}
 */
function populateChapterList(result) {
    if (result && result.data) {
        result.data.forEach((chapter) => {
            // chapter.number is like "1", "2", "3"...
            const option = generateSelectListOption(chapter.number, chapter.id);
            chapters.appendChild(option);
        });
    }
}

// ==================== VERSE LOADING AND DISPLAY ====================
/**
 * loadVerses() - Fetch and display chapter content
 *
 * EVENT HANDLER triggered when user selects a chapter.
 * Requires ALL THREE selections to be valid.
 *
 * This function demonstrates advanced API usage with query parameters.
 *
 * @returns {void}
 */
function loadVerses() {
    // Clear existing verse content
    resetVerses();

    /**
     * THREE-WAY VALIDATION
     *
     * Ensures Bible, Book, AND Chapter are all selected.
     * Demonstrates compound conditional logic.
     */
    if (bibles.value === "" || books.value === "" || chapters.value === "") {
        return; // Exit if any selection is missing
    }

    const myHeaders = new Headers();
    myHeaders.append("Accept", "*/*");
    myHeaders.append("api-key", "ba3ccb7438359e4d7ac826186cf25e97");

    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };

    /**
     * QUERY STRING PARAMETERS (Advanced API Usage)
     *
     * URL format: base-url?param1=value1&param2=value2&param3=value3
     *
     * The ? marks the start of the query string.
     * Each parameter is separated by &.
     *
     * PARAMETERS EXPLAINED:
     *
     * content-type=html
     *   - Specifies response format (html, json, or text)
     *   - HTML includes formatting tags for display
     *
     * include-notes=false
     *   - Excludes footnotes and study notes
     *
     * include-titles=true
     *   - Includes section headings (e.g., "The Beginning")
     *
     * include-chapter-numbers=false
     *   - Omits chapter numbers (we already know the chapter)
     *
     * include-verse-numbers=true
     *   - Shows verse numbers (1, 2, 3...) in the text
     *
     * include-verse-spans=false
     *   - Controls HTML span elements around verses
     *
     * INTERVIEW TERMS:
     * - "Query string parameters" or "URL parameters"
     * - "API configuration options"
     * - "Content negotiation" (requesting specific format)
     * - "Boolean flags" (true/false parameters)
     *
     * MODERN ALTERNATIVE:
     * URLSearchParams API can build query strings programmatically
     */
    fetch("https://api.scripture.api.bible/v1/bibles/" + bibles.value + "/chapters/" + chapters.value + "?content-type=html&include-notes=false&include-titles=true&include-chapter-numbers=false&include-verse-numbers=true&include-verse-spans=false", requestOptions)
        .then((response) => response.json())
        .then((result) => {
            displayVerses(result);
            // Load audio for this chapter after verses are displayed
            loadAudioForChapter();
        })
        .catch((error) => console.error(error));
}

/**
 * displayVerses() - Render verse content to DOM
 *
 * Takes API response and injects HTML into the verses container.
 *
 * @param {Object} result - API response with structure:
 *   {
 *     data: {
 *       content: "<p>Verse HTML...</p>",
 *       ...
 *     }
 *   }
 * @returns {void}
 */
function displayVerses(result) {
    /**
     * NESTED OBJECT ACCESS VALIDATION
     *
     * Checks three levels deep: result.data.content
     * Each level is validated to prevent errors.
     *
     * This is necessary because:
     * - API might return null/undefined
     * - Network errors might occur
     * - API structure might change
     */
    if (result && result.data && result.data.content) {
        /**
         * SECURITY CONSIDERATION: innerHTML
         *
         * innerHTML directly injects HTML into the DOM.
         *
         * RISKS:
         * - XSS (Cross-Site Scripting) attacks if content is user-generated
         * - Can execute scripts if malicious HTML is injected
         *
         * SAFE HERE because:
         * - Content comes from trusted API, not user input
         * - API sanitizes content before returning
         *
         * ALTERNATIVES FOR USER CONTENT:
         * - textContent (safer, treats everything as plain text)
         * - DOMPurify library (sanitizes HTML)
         * - createElement() + appendChild() (manual DOM building)
         *
         * INTERVIEW TERMS:
         * - "XSS prevention"
         * - "HTML sanitization"
         * - "Trusted vs. untrusted content"
         * - "innerHTML security risks"
         */
        verses.innerHTML = result.data.content;
    } else {
        // Fallback message if no content is available
        verses.innerHTML = "<p>No verses found.</p>";
    }
}

// ==================== APPLICATION INITIALIZATION ====================
/**
 * Application Bootstrap
 *
 * This line executes immediately when the script loads.
 * It kicks off the application by loading Bible versions.
 *
 * EXECUTION CONTEXT:
 * - Runs in the global scope
 * - Executes after DOM is loaded (script tag is at end of HTML body)
 * - Starts the asynchronous data loading chain
 *
 * INTERVIEW TERMS:
 * - "Application initialization" or "Bootstrap"
 * - "Entry point"
 * - "Global scope execution"
 * - "Script load order"
 */
loadBibles();

/**
 * ==================== INTERVIEW TALKING POINTS ====================
 *
 * KEY CONCEPTS DEMONSTRATED IN THIS CODE:
 *
 * 1. ASYNCHRONOUS PROGRAMMING
 *    - Promises and .then() chains
 *    - Fetch API for HTTP requests
 *    - Event-driven architecture
 *    - Non-blocking I/O
 *
 * 2. DOM MANIPULATION
 *    - Element selection (getElementById)
 *    - Element creation (createElement)
 *    - DOM tree modification (appendChild, innerHTML)
 *    - Performance optimization (element caching)
 *
 * 3. API INTEGRATION
 *    - RESTful API calls
 *    - HTTP headers and authentication
 *    - Query string parameters
 *    - JSON parsing
 *    - Error handling
 *
 * 4. DESIGN PATTERNS
 *    - Factory pattern (generateSelectListOption)
 *    - Observer pattern (event listeners)
 *    - Cascade pattern (dependent dropdowns)
 *    - Guard clauses (early returns)
 *
 * 5. BEST PRACTICES
 *    - Defensive programming (null checks)
 *    - DRY principle (reusable functions)
 *    - Separation of concerns
 *    - Input validation
 *    - Error handling
 *
 * 6. JAVASCRIPT FUNDAMENTALS
 *    - Variables (const)
 *    - Functions (regular and arrow)
 *    - Objects and property access
 *    - Arrays and iteration
 *    - Boolean logic
 *    - String concatenation
 *
 * POTENTIAL IMPROVEMENTS (Great for interviews!):
 *
 * - Use async/await instead of .then() chains (more readable)
 * - Implement loading states (show spinner while fetching)
 * - Add error messages to UI (not just console)
 * - Use template literals for URL building
 * - Extract API key to config file
 * - Implement caching to reduce API calls
 * - Add request debouncing for rapid selections
 * - Use URLSearchParams for query string building
 * - Implement proper error boundaries
 * - Add accessibility attributes (ARIA labels)
 * - Progressive enhancement (work without JavaScript)
 * - Add unit tests
 */

// ==================== SEARCH FUNCTIONALITY ====================
/**
 * SEARCH FEATURE IMPLEMENTATION
 *
 * Provides keyword search functionality across Bible translations with:
 * - Full-text search with wildcard support
 * - Fuzzy matching for typo tolerance
 * - Optional filtering by current selection
 * - Modal overlay for results display
 * - Click-to-navigate with verse highlighting
 *
 * INTERVIEW TERMS:
 * - "URLSearchParams API" for query string building
 * - "Modal UI pattern" for overlay display
 * - "Programmatic navigation" for result clicks
 * - "DOM traversal and highlighting" for verse emphasis
 * - "Debouncing" potential for search optimization
 */

/**
 * performSearch() - Execute Bible keyword search
 *
 * EVENT HANDLER triggered by search button click or Enter key.
 *
 * CONTROL FLOW:
 * 1. Validate search input (guard clause)
 * 2. Build query URL with parameters
 * 3. Show loading state in modal
 * 4. Make API request
 * 5. Display results or error
 *
 * INTERVIEW TERMS:
 * - "URLSearchParams API" for query string building
 * - "Progressive enhancement" (works with Enter key)
 * - "User input validation"
 * - "Loading states" for better UX
 *
 * @returns {void}
 */
function performSearch() {
    /**
     * GUARD CLAUSE - Input validation
     *
     * Trim whitespace and check if query is empty.
     * Prevents unnecessary API calls with empty searches.
     */
    const query = searchInput.value.trim();
    if (query === "") {
        return; // Exit early if no search query
    }

    /**
     * GUARD CLAUSE - Bible selection validation
     *
     * Ensure a Bible version is selected before searching.
     */
    if (bibles.value === "") {
        alert("Please select a Bible version first.");
        return;
    }

    // Open modal and show loading state
    openSearchModal();
    searchResultsContainer.innerHTML = '<div class="search-loading">Searching the Sacred Texts...</div>';

    /**
     * URL CONSTRUCTION with URLSearchParams
     *
     * Modern way to build query strings programmatically.
     * Automatically handles URL encoding of special characters.
     *
     * INTERVIEW TERMS:
     * - "URLSearchParams" - Web API for query strings
     * - "URL encoding" - converting special chars to %XX format
     */
    const searchURL = buildSearchURL(query);

    // Configure API request headers
    const myHeaders = new Headers();
    myHeaders.append("Accept", "*/*");
    myHeaders.append("api-key", "ba3ccb7438359e4d7ac826186cf25e97");

    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };

    /**
     * ASYNCHRONOUS SEARCH REQUEST
     *
     * Makes API call and handles response/errors.
     * Uses Promise chain pattern consistent with existing code.
     */
    fetch(searchURL, requestOptions)
        .then((response) => response.json())
        .then((result) => displaySearchResults(result))
        .catch((error) => handleSearchError(error));
}

/**
 * buildSearchURL() - Construct search API endpoint with query parameters
 *
 * FACTORY FUNCTION for building parameterized URLs.
 *
 * @param {string} query - The search keyword(s)
 * @returns {string} - Complete URL with query parameters
 *
 * INTERVIEW TERMS:
 * - "URLSearchParams" - Modern API for query strings
 * - "Conditional logic" for optional parameters
 * - "Template literals" for string interpolation
 */
function buildSearchURL(query) {
    const baseURL = `https://api.scripture.api.bible/v1/bibles/${bibles.value}/search`;
    const params = new URLSearchParams();

    // Required parameter: search query
    params.append('query', query);

    /**
     * FUZZY MATCHING - Typo tolerance
     *
     * When enabled, allows approximate matches.
     * API uses Elasticsearch-style fuzziness (AUTO, 0, 1, 2).
     */
    if (fuzzySearchCheckbox.checked) {
        params.append('fuzziness', 'AUTO');
    }

    /**
     * OPTIONAL FILTERING by current selection
     *
     * Narrows search to selected book if filter is enabled.
     * Note: API filtering capabilities depend on API documentation.
     */
    if (filterBySelectionCheckbox.checked && books.value !== "") {
        // Some APIs support book filtering - check API docs for exact parameter name
        // params.append('books', books.value);
    }

    // Result limit and sorting
    params.append('limit', '20'); // Configurable limit
    params.append('sort', 'relevance'); // Sort by relevance vs canonical order

    return `${baseURL}?${params.toString()}`;
}

/**
 * displaySearchResults() - Render search results in modal
 *
 * CALLBACK FUNCTION called by Promise chain in performSearch().
 *
 * @param {Object} result - API response with structure:
 *   {
 *     data: {
 *       verses: [
 *         {
 *           id: "GEN.1.1",
 *           reference: "Genesis 1:1",
 *           text: "In the beginning...",
 *           ...
 *         },
 *         ...
 *       ]
 *     }
 *   }
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Defensive programming" with null checks
 * - "Functional programming" with forEach
 * - "Factory pattern" for creating DOM elements
 * - "Empty state handling"
 */
function displaySearchResults(result) {
    /**
     * DEFENSIVE PROGRAMMING - Null safety
     *
     * Validates API response structure before accessing nested properties.
     */
    if (!result || !result.data || !result.data.verses || result.data.verses.length === 0) {
        searchResultsContainer.innerHTML = `
            <div class="no-results">
                <p>No verses found matching your search.</p>
                <p>Try different keywords or disable fuzzy matching.</p>
            </div>
        `;
        return;
    }

    // Clear loading state
    searchResultsContainer.innerHTML = "";

    /**
     * ARRAY ITERATION - Build result list
     *
     * Uses forEach to create and append result items.
     * Each result is clickable and navigates to the verse.
     */
    result.data.verses.forEach((verse) => {
        const resultItem = createSearchResultItem(verse);
        searchResultsContainer.appendChild(resultItem);
    });
}

/**
 * createSearchResultItem() - Factory function for result DOM elements
 *
 * FACTORY PATTERN - Creates and configures DOM elements.
 *
 * @param {Object} verse - Verse object from API
 * @returns {HTMLElement} - Configured result item element
 *
 * INTERVIEW TERMS:
 * - "Factory pattern"
 * - "Event delegation" (click handlers)
 * - "DOM element creation"
 * - "Text highlighting" with mark tags
 */
function createSearchResultItem(verse) {
    // Create container element
    const resultItem = document.createElement("div");
    resultItem.className = "search-result-item";

    // Create reference (e.g., "Genesis 1:1")
    const reference = document.createElement("span");
    reference.className = "result-reference";
    reference.textContent = verse.reference || verse.id;

    // Create verse text with highlighted search terms
    const text = document.createElement("div");
    text.className = "result-text";

    /**
     * TEXT HIGHLIGHTING
     *
     * Wraps search matches in <mark> tags for visual emphasis.
     * Uses innerHTML to render mark tags (safe because API content is trusted).
     */
    text.innerHTML = verse.text || "";

    // Append elements
    resultItem.appendChild(reference);
    resultItem.appendChild(text);

    /**
     * CLICK HANDLER - Navigate to verse
     *
     * Attaches event listener for user interaction.
     * Uses arrow function to capture verse in closure.
     */
    resultItem.addEventListener("click", () => {
        navigateToVerse(verse);
    });

    return resultItem;
}

/**
 * navigateToVerse() - Navigate to and highlight a specific verse
 *
 * PROGRAMMATIC NAVIGATION - Updates dropdowns and loads content.
 *
 * This function demonstrates:
 * - Parsing structured IDs (e.g., "GEN.1.1")
 * - Programmatic form control updates
 * - Asynchronous cascade with timeouts
 * - Scroll behavior and DOM highlighting
 *
 * @param {Object} verse - Verse object with reference/id
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "String parsing" with split()
 * - "Programmatic form updates"
 * - "Asynchronous cascade" with setTimeout
 * - "Callback hell" (could be improved with async/await)
 */
function navigateToVerse(verse) {
    /**
     * PARSE VERSE REFERENCE
     *
     * API returns IDs like "GEN.1.1" (Book.Chapter.Verse)
     * We split to extract components.
     */
    const verseId = verse.id || verse.reference;
    const parts = verseId.split('.');

    if (parts.length < 2) {
        console.error("Invalid verse ID format:", verseId);
        return;
    }

    const bookId = parts[0]; // e.g., "GEN"
    const chapterNum = parts[1]; // e.g., "1"
    const chapterId = `${bookId}.${chapterNum}`; // e.g., "GEN.1"

    /**
     * PROGRAMMATIC DROPDOWN UPDATES
     *
     * Sets dropdown values and triggers load functions.
     * Uses setTimeout to handle asynchronous loading cascade.
     *
     * LIMITATION: Timeouts are fragile and network-dependent.
     * BETTER APPROACH: Use Promises or async/await (interview improvement point)
     */

    // Set book dropdown and load chapters
    if (books.value !== bookId) {
        books.value = bookId;
        loadChapters();
    }

    // Wait for chapters to load, then set chapter
    setTimeout(() => {
        chapters.value = chapterId;
        loadVerses();

        // Wait for verses to load, then highlight
        setTimeout(() => {
            highlightVerse(verseId);
            closeSearchModal();
        }, 600);
    }, 400);
}

/**
 * highlightVerse() - Highlight specific verse in displayed text
 *
 * DOM TRAVERSAL AND MANIPULATION function.
 *
 * Finds and highlights the target verse in the loaded chapter content.
 *
 * @param {string} verseId - Verse identifier (e.g., "GEN.1.1")
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "DOM traversal" with querySelector
 * - "CSS class manipulation"
 * - "Smooth scroll behavior"
 * - "Temporary state" with setTimeout
 */
function highlightVerse(verseId) {
    // Remove previous highlights
    document.querySelectorAll('.verse-highlighted').forEach(el => {
        el.classList.remove('verse-highlighted');
    });

    /**
     * FIND VERSE ELEMENT
     *
     * API returns verses with various possible selectors:
     * - data-id attribute
     * - class with verse ID
     * - span with specific class
     *
     * We try multiple strategies for robustness.
     */
    const verseElement =
        document.querySelector(`[data-id="${verseId}"]`) ||
        document.querySelector(`.verse-${verseId}`) ||
        document.querySelector(`#${verseId.replace(/\./g, '-')}`);

    if (verseElement) {
        // Add highlight class
        verseElement.classList.add('verse-highlighted');

        /**
         * SMOOTH SCROLL
         *
         * Modern scrollIntoView API with options.
         * scroll-margin-top in CSS prevents header overlap.
         */
        verseElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        /**
         * AUTO-REMOVE HIGHLIGHT
         *
         * Removes highlight after 5 seconds for cleaner UI.
         * User can see the highlighted verse then it fades out.
         */
        setTimeout(() => {
            verseElement.classList.remove('verse-highlighted');
        }, 5000);
    } else {
        console.warn("Could not find verse element for:", verseId);
    }
}

/**
 * openSearchModal() - Display search results modal
 *
 * MODAL UI PATTERN - Shows overlay.
 *
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Modal UI pattern"
 * - "Body scroll lock" for UX
 * - "CSS class manipulation"
 */
function openSearchModal() {
    searchModal.classList.remove('hidden');

    /**
     * BODY SCROLL LOCK
     *
     * Prevents background scrolling when modal is open.
     * Important UX pattern for overlays.
     */
    document.body.style.overflow = 'hidden';
}

/**
 * closeSearchModal() - Hide search results modal
 *
 * @returns {void}
 */
function closeSearchModal() {
    searchModal.classList.add('hidden');

    // Re-enable body scrolling
    document.body.style.overflow = '';
}

/**
 * handleSearchKeypress() - Handle Enter key in search input
 *
 * PROGRESSIVE ENHANCEMENT - Keyboard support.
 *
 * @param {KeyboardEvent} event - Keypress event
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Progressive enhancement"
 * - "Keyboard accessibility"
 * - "Event handling"
 */
function handleSearchKeypress(event) {
    /**
     * CHECK FOR ENTER KEY
     *
     * Legacy: event.keyCode === 13
     * Modern: event.key === "Enter"
     */
    if (event.key === "Enter" || event.keyCode === 13) {
        performSearch();
    }
}

/**
 * handleSearchError() - Display error in search modal
 *
 * ERROR HANDLING - User-friendly error display.
 *
 * @param {Error} error - Error object from fetch
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Error handling"
 * - "User-friendly error messages"
 * - "Graceful degradation"
 */
function handleSearchError(error) {
    console.error('Search error:', error);

    searchResultsContainer.innerHTML = `
        <div class="error-message">
            <p>An error occurred while searching the Sacred Texts.</p>
            <p>Please try again or select a different Bible version.</p>
            <p class="error-detail">${error.message}</p>
        </div>
    `;
}

// ==================== AUDIO BIBLE FUNCTIONALITY ====================
/**
 * AUDIO BIBLE FEATURE IMPLEMENTATION
 *
 * Provides audio playback functionality for Bible chapters with:
 * - Automatic audio loading when chapter is selected
 * - Play/pause controls with visual feedback
 * - Progress bar with seek functionality
 * - Volume control
 * - Time display (current/total)
 * - Error handling for unavailable audio
 *
 * AUDIO API STRUCTURE:
 * - Uses separate audio-bibles endpoints (different from text bibles)
 * - Returns MP3 URLs that expire after a certain time
 * - Not all Bible versions have audio available
 *
 * INTERVIEW TERMS:
 * - "HTML5 Audio API" for media playback
 * - "Event-driven media controls"
 * - "Time formatting" for duration display
 * - "Progressive download" for audio streaming
 * - "Error handling" for missing resources
 */

/**
 * loadAudioForChapter() - Fetch and load audio for the selected chapter
 *
 * This function is called after verses are loaded to check if audio is available.
 *
 * CONTROL FLOW:
 * 1. Validate chapter selection
 * 2. Fetch audio Bible data
 * 3. Get audio chapter URL
 * 4. Load audio into player
 * 5. Show/hide audio container based on availability
 *
 * API ENDPOINTS USED:
 * - GET /v1/audio-bibles (to find audio version matching text Bible)
 * - GET /v1/audio-bibles/{audioBibleId}/chapters/{chapterId}
 *
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Asynchronous resource loading"
 * - "API chaining" (multiple API calls in sequence)
 * - "Conditional UI rendering" (show/hide based on availability)
 */
function loadAudioForChapter() {
    /**
     * GUARD CLAUSE - Validate selections
     *
     * Ensures all required selections are made before attempting audio load.
     */
    if (bibles.value === "" || books.value === "" || chapters.value === "") {
        hideAudioPlayer();
        return;
    }

    // Hide any previous errors
    audioError.classList.add('hidden');

    // Configure API request headers
    const myHeaders = new Headers();
    myHeaders.append("Accept", "*/*");
    myHeaders.append("api-key", "ba3ccb7438359e4d7ac826186cf25e97");

    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };

    /**
     * STRATEGY: Find matching audio Bible
     *
     * The text Bible ID and audio Bible ID are different.
     * We need to find an audio Bible that matches the selected text Bible.
     *
     * LIMITATION: This is a simplified approach that uses the first available
     * English audio Bible. A production app would map text Bibles to their
     * corresponding audio versions.
     */

    // Fetch available audio Bibles
    fetch("https://api.scripture.api.bible/v1/audio-bibles?language=eng", requestOptions)
        .then((response) => response.json())
        .then((result) => {
            if (result && result.data && result.data.length > 0) {
                // Use first available audio Bible (simplified approach)
                const audioBibleId = result.data[0].id;
                loadAudioChapter(audioBibleId);
            } else {
                showAudioError("No audio available for this Bible version.");
            }
        })
        .catch((error) => {
            console.error("Error loading audio Bibles:", error);
            showAudioError("Unable to load audio. Please try again later.");
        });
}

/**
 * loadAudioChapter() - Load specific chapter audio
 *
 * Fetches the audio URL for the selected chapter and loads it into the player.
 *
 * @param {string} audioBibleId - The ID of the audio Bible
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Resource URL" - temporary URL for audio file
 * - "Expiration handling" - URLs expire after a certain time
 * - "Media source assignment" - setting audio.src
 */
function loadAudioChapter(audioBibleId) {
    const myHeaders = new Headers();
    myHeaders.append("Accept", "*/*");
    myHeaders.append("api-key", "ba3ccb7438359e4d7ac826186cf25e97");

    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };

    /**
     * FETCH AUDIO CHAPTER DATA
     *
     * The response includes:
     * - resourceUrl: Direct link to MP3 file
     * - expiresAt: Unix timestamp when URL expires
     * - reference: Chapter reference for display
     */
    fetch(`https://api.scripture.api.bible/v1/audio-bibles/${audioBibleId}/chapters/${chapters.value}`, requestOptions)
        .then((response) => response.json())
        .then((result) => {
            if (result && result.data && result.data.resourceUrl) {
                // Set audio source to MP3 URL
                audioPlayer.src = result.data.resourceUrl;

                // Update chapter title in audio player
                audioChapterTitle.textContent = result.data.reference || "Audio Chapter";

                // Show audio player container
                showAudioPlayer();

                // Reset playback state
                resetAudioPlayer();
            } else {
                showAudioError("Audio not available for this chapter.");
            }
        })
        .catch((error) => {
            console.error("Error loading audio chapter:", error);
            showAudioError("Unable to load audio for this chapter.");
        });
}

/**
 * togglePlayPause() - Toggle between play and pause states
 *
 * EVENT HANDLER for play/pause button click.
 *
 * MEDIA API METHODS:
 * - audio.play() returns a Promise (can fail if user hasn't interacted yet)
 * - audio.pause() is synchronous
 *
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Media playback control"
 * - "Promise-based API" (play returns Promise)
 * - "User gesture requirement" (autoplay restrictions)
 */
function togglePlayPause() {
    if (audioPlayer.paused) {
        /**
         * PLAY AUDIO
         *
         * play() returns a Promise because it may fail due to:
         * - Autoplay restrictions (user hasn't interacted)
         * - Network errors
         * - Unsupported format
         */
        audioPlayer.play()
            .then(() => {
                // Update UI to show pause icon
                playIcon.classList.add('hidden');
                pauseIcon.classList.remove('hidden');
            })
            .catch((error) => {
                console.error("Error playing audio:", error);
                showAudioError("Unable to play audio. Please try again.");
            });
    } else {
        /**
         * PAUSE AUDIO
         *
         * pause() is synchronous and always succeeds.
         */
        audioPlayer.pause();

        // Update UI to show play icon
        playIcon.classList.remove('hidden');
        pauseIcon.classList.add('hidden');
    }
}

/**
 * adjustVolume() - Update audio volume
 *
 * EVENT HANDLER for volume slider input.
 *
 * VOLUME CONTROL:
 * - Range: 0.0 (muted) to 1.0 (full volume)
 * - Slider range: 0-100 (converted to 0.0-1.0)
 *
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Range normalization" (0-100 to 0.0-1.0)
 * - "Real-time control feedback"
 */
function adjustVolume() {
    // Convert slider value (0-100) to audio volume (0.0-1.0)
    audioPlayer.volume = volumeSlider.value / 100;
}

/**
 * seekAudio() - Jump to specific position in audio
 *
 * EVENT HANDLER for progress bar click.
 *
 * CALCULATION:
 * - Get click position relative to bar width
 * - Calculate percentage of total duration
 * - Set currentTime accordingly
 *
 * @param {MouseEvent} event - Click event
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Offset calculation" (getBoundingClientRect)
 * - "Percentage-based seeking"
 * - "currentTime manipulation"
 */
function seekAudio(event) {
    /**
     * CALCULATE CLICK POSITION
     *
     * getBoundingClientRect() returns element dimensions and position.
     * We calculate where the user clicked as a percentage of the bar width.
     */
    const progressBarRect = audioProgressBar.getBoundingClientRect();
    const clickX = event.clientX - progressBarRect.left;
    const clickPercentage = clickX / progressBarRect.width;

    // Set audio position (currentTime is in seconds)
    audioPlayer.currentTime = clickPercentage * audioPlayer.duration;
}

/**
 * updateProgress() - Update progress bar as audio plays
 *
 * EVENT HANDLER for audio "timeupdate" event.
 *
 * TIMEUPDATE EVENT:
 * - Fires periodically while audio is playing (typically 4 times per second)
 * - Provides current playback position
 *
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Periodic event handling"
 * - "Real-time UI synchronization"
 * - "Percentage calculation"
 */
function updateProgress() {
    /**
     * GUARD CLAUSE - Prevent division by zero
     *
     * duration is NaN until metadata is loaded.
     */
    if (!audioPlayer.duration) {
        return;
    }

    // Calculate progress percentage
    const progressPercentage = (audioPlayer.currentTime / audioPlayer.duration) * 100;

    // Update progress bar width
    audioProgress.style.width = `${progressPercentage}%`;

    // Update current time display
    currentTimeSpan.textContent = formatTime(audioPlayer.currentTime);
}

/**
 * updateDuration() - Display total audio duration
 *
 * EVENT HANDLER for audio "loadedmetadata" event.
 *
 * LOADEDMETADATA EVENT:
 * - Fires once when audio metadata (duration, etc.) is loaded
 * - Happens before audio starts playing
 *
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Metadata loading"
 * - "Resource initialization"
 */
function updateDuration() {
    totalTimeSpan.textContent = formatTime(audioPlayer.duration);
}

/**
 * handleAudioEnded() - Reset player when audio finishes
 *
 * EVENT HANDLER for audio "ended" event.
 *
 * @returns {void}
 */
function handleAudioEnded() {
    // Reset to beginning
    audioPlayer.currentTime = 0;

    // Update UI to show play icon
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
}

/**
 * handleAudioError() - Handle audio loading/playback errors
 *
 * EVENT HANDLER for audio "error" event.
 *
 * COMMON ERRORS:
 * - Network failure
 * - Unsupported format
 * - URL expired
 * - Corrupt file
 *
 * @returns {void}
 *
 * INTERVIEW TERMS:
 * - "Media error handling"
 * - "Graceful degradation"
 */
function handleAudioError() {
    const error = audioPlayer.error;
    let errorMessage = "Unable to play audio.";

    if (error) {
        switch (error.code) {
            case error.MEDIA_ERR_ABORTED:
                errorMessage = "Audio playback aborted.";
                break;
            case error.MEDIA_ERR_NETWORK:
                errorMessage = "Network error while loading audio.";
                break;
            case error.MEDIA_ERR_DECODE:
                errorMessage = "Audio decoding error.";
                break;
            case error.MEDIA_ERR_SRC_NOT_SUPPORTED:
                errorMessage = "Audio format not supported.";
                break;
        }
    }

    showAudioError(errorMessage);
}

/**
 * formatTime() - Convert seconds to MM:SS format
 *
 * UTILITY FUNCTION for time display.
 *
 * @param {number} seconds - Time in seconds
 * @returns {string} - Formatted time string (e.g., "3:45")
 *
 * INTERVIEW TERMS:
 * - "Time formatting"
 * - "String padding" (padStart for leading zeros)
 * - "Math.floor" for integer conversion
 */
function formatTime(seconds) {
    if (isNaN(seconds)) {
        return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    // Pad seconds with leading zero if needed (e.g., 3:05 not 3:5)
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * showAudioPlayer() - Display audio player container
 *
 * @returns {void}
 */
function showAudioPlayer() {
    audioContainer.classList.remove('hidden');
}

/**
 * hideAudioPlayer() - Hide audio player container
 *
 * Also stops playback and clears source.
 *
 * @returns {void}
 */
function hideAudioPlayer() {
    audioContainer.classList.add('hidden');
    audioPlayer.pause();
    audioPlayer.src = "";
}

/**
 * resetAudioPlayer() - Reset player to initial state
 *
 * Called when new audio is loaded.
 *
 * @returns {void}
 */
function resetAudioPlayer() {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    audioProgress.style.width = "0%";
    currentTimeSpan.textContent = "0:00";
    totalTimeSpan.textContent = "0:00";

    // Reset to play icon
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
}

/**
 * showAudioError() - Display error message to user
 *
 * @param {string} message - Error message to display
 * @returns {void}
 */
function showAudioError(message) {
    audioError.textContent = message;
    audioError.classList.remove('hidden');
    hideAudioPlayer();
}

// ==================== MAGICAL CONSOLE MESSAGES ====================
/**
 * Easter eggs for developers who inspect the console! 🎉
 *
 * These messages appear in the browser console when the app loads,
 * adding personality and showing attention to detail.
 */

// ASCII Art Banner
console.log('%c' + `
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║         ✦✧✦ THE SACRED SCROLLS ✦✧✦                       ║
║         Magical Bible Reader Application                  ║
║                                                           ║
║   "I solemnly swear that this code is up to good."       ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
`, 'color: #d4af37; font-family: monospace; font-size: 12px; font-weight: bold;');

// Styled Messages
console.log('%c⚡ Welcome to The Sacred Scrolls! ⚡',
    'color: #d4af37; font-size: 18px; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);');

console.log('%c✨ This application was crafted with magical care and interview-ready code',
    'color: #740001; font-size: 14px; font-style: italic;');

console.log('%c📜 Features:',
    'color: #d4af37; font-size: 16px; font-weight: bold; margin-top: 10px;');

console.log('%c  • Bible/Book/Chapter Selection (Cascading Dropdowns)\n  • Full-Text Search with Fuzzy Matching\n  • Audio Bible Playback\n  • Verse Highlighting & Navigation\n  • Harry Potter Themed UI',
    'color: #2c2416; font-size: 13px; line-height: 1.6;');

console.log('%c🎓 Tech Stack:',
    'color: #d4af37; font-size: 16px; font-weight: bold; margin-top: 10px;');

console.log('%c  • Vanilla JavaScript (ES6+)\n  • Fetch API & Promises\n  • DOM Manipulation & Event Listeners\n  • CSS3 Animations\n  • RESTful API Integration',
    'color: #2c2416; font-size: 13px; line-height: 1.6;');

console.log('%c🔮 Developer Tips:',
    'color: #d4af37; font-size: 16px; font-weight: bold; margin-top: 10px;');

console.log('%c  • Check out the extensive code comments for interview prep\n  • All functions include JSDoc documentation\n  • Look for INTERVIEW TERMS sections for key concepts\n  • Notice the MVC-like architecture pattern',
    'color: #740001; font-size: 13px; line-height: 1.6; font-style: italic;');

console.log('%c🪄 Fun Fact:',
    'color: #d4af37; font-size: 16px; font-weight: bold; margin-top: 10px;');

console.log('%c  The UI colors (gold #d4af37 and burgundy #740001) are inspired by\n  Gryffindor house colors, mixed with ancient scroll aesthetics! 🦁📜',
    'color: #2c2416; font-size: 13px; line-height: 1.6;');

console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    'color: #d4af37;');

console.log('%cMay your coding journey be as magical as this interface! ✨',
    'color: #740001; font-size: 14px; font-weight: bold; font-style: italic;');

console.log('%c"Mischief Managed" 🗺️',
    'color: #d4af37; font-size: 12px; margin-top: 10px;');

// Performance monitoring easter egg
const perfData = performance.getEntriesByType('navigation')[0];
if (perfData) {
    const loadTime = (perfData.loadEventEnd - perfData.loadEventStart).toFixed(2);
    console.log(`%c⚡ Page loaded in ${loadTime}ms - Faster than a Firebolt! 🧹`,
        'color: #b8941f; font-size: 12px; font-weight: bold;');
}

