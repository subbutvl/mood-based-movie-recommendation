import { Book, Recommendation } from '@/types';

export class OpenLibraryService {
  private static instance: OpenLibraryService;
  private readonly baseUrl = 'https://openlibrary.org';
  private usedOffsets: Set<number> = new Set();
  private usedSorts: Set<string> = new Set();

  static getInstance(): OpenLibraryService {
    if (!OpenLibraryService.instance) {
      OpenLibraryService.instance = new OpenLibraryService();
    }
    return OpenLibraryService.instance;
  }

  private async fetchWithErrorHandling(url: string): Promise<any> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Open Library API Error:', error);
      throw new Error('Failed to fetch data from Open Library. Please check your internet connection.');
    }
  }

  private getVariedOffset(): number {
    // Generate varied offsets for different results
    const maxOffset = 500; // Open Library has lots of books
    const stepSize = 20;
    const availableOffsets = [];
    
    for (let i = 0; i <= maxOffset; i += stepSize) {
      if (!this.usedOffsets.has(i)) {
        availableOffsets.push(i);
      }
    }
    
    // Reset if all offsets used
    if (availableOffsets.length === 0) {
      this.usedOffsets.clear();
      for (let i = 0; i <= maxOffset; i += stepSize) {
        availableOffsets.push(i);
      }
    }
    
    const selectedOffset = availableOffsets[Math.floor(Math.random() * availableOffsets.length)];
    this.usedOffsets.add(selectedOffset);
    
    console.log(`📚 Selected book offset: ${selectedOffset} for variety`);
    return selectedOffset;
  }

  private getVariedSort(): string {
    const sortOptions = [
      'new', 'old', 'title', 'random'
    ];
    
    const availableSorts = sortOptions.filter(sort => !this.usedSorts.has(sort));
    
    if (availableSorts.length === 0) {
      this.usedSorts.clear();
      availableSorts.push(...sortOptions);
    }
    
    const selectedSort = availableSorts[Math.floor(Math.random() * availableSorts.length)];
    this.usedSorts.add(selectedSort);
    
    console.log(`📊 Selected book sort: ${selectedSort}`);
    return selectedSort;
  }

  async searchBooksBySubject(
    subject: string, 
    limit: number = 10, 
    offset: number = 0,
    forceVariety: boolean = false
  ): Promise<Book[]> {
    try {
      // Clean and format subject for API
      const formattedSubject = subject.toLowerCase().replace(/[^a-z0-9]/g, '_');
      
      // Use varied parameters when requested
      const actualOffset = forceVariety ? this.getVariedOffset() : offset;
      const sort = forceVariety ? this.getVariedSort() : 'new';
      
      let url = `${this.baseUrl}/subjects/${formattedSubject}.json?limit=${limit}&offset=${actualOffset}&details=true`;
      
      if (sort !== 'new') {
        url += `&sort=${sort}`;
      }

      console.log(`📖 Fetching books for subject "${subject}" with offset ${actualOffset} and sort "${sort}"`);
      
      const data = await this.fetchWithErrorHandling(url);

      if (!data.works || !Array.isArray(data.works)) {
        return [];
      }

      // Enhanced filtering for quality
      const qualityBooks = data.works
        .filter((work: any) => 
          work.title && 
          work.title.length > 3 &&
          work.authors && 
          work.authors.length > 0 &&
          work.availability?.status !== 'error' &&
          // Filter out very short or suspicious titles
          !work.title.toLowerCase().includes('test') &&
          !work.title.toLowerCase().includes('[') &&
          work.title.split(' ').length >= 2 // At least 2 words in title
        )
        .map((work: any) => this.transformToBook(work));

      // Additional shuffle for variety
      const shuffledBooks = forceVariety ? this.shuffleArray(qualityBooks) : qualityBooks;
      
      console.log(`📚 Subject "${subject}": ${shuffledBooks.length} quality books found`);
      return shuffledBooks.slice(0, limit);

    } catch (error) {
      console.error(`Error fetching books for subject "${subject}":`, error);
      return [];
    }
  }

  // NEW: Get top trending books as filler content
  async getTopTrendingBooks(count: number, excludedBookIds: Set<string> = new Set()): Promise<Book[]> {
    try {
      console.log(`🎲 Fetching ${count} top trending books as filler content`);
      
      // Use multiple popular subjects to get varied high-quality books
      const popularSubjects = ['fiction', 'bestseller', 'fantasy', 'mystery', 'romance', 'science_fiction'];
      const booksPerSubject = Math.ceil(count * 1.5 / popularSubjects.length);
      
      const bookPromises = popularSubjects.map(async (subject, index) => {
        // Stagger requests and use high-quality filters
        const delay = index * 150;
        return new Promise(resolve => {
          setTimeout(async () => {
            try {
              const url = `${this.baseUrl}/subjects/${subject}.json?limit=${booksPerSubject}&sort=new&details=true`;
              const data = await this.fetchWithErrorHandling(url);
              
              if (!data.works) return resolve([]);
              
              const qualityBooks = data.works
                .filter((work: any) => 
                  work.title && 
                  work.authors && 
                  work.authors.length > 0 &&
                  work.title.length > 5 &&
                  !excludedBookIds.has(work.key) &&
                  // Higher quality filters for trending books
                  (work.want_to_read_count || 0) >= 10 &&
                  (work.already_read_count || 0) >= 5
                )
                .map((work: any) => this.transformToBook(work));
              
              resolve(qualityBooks);
            } catch {
              resolve([]);
            }
          }, delay);
        });
      });
      
      const results = await Promise.all(bookPromises) as Book[][];
      const allBooks = results.flat();
      
      // Apply quality scoring and selection
      const scoredBooks = allBooks.map(book => ({
        book,
        score: this.calculateBookQualityScore(book)
      }));
      
      // Sort by quality score
      scoredBooks.sort((a, b) => b.score - a.score);
      
      // Remove duplicates and get top books
      const uniqueBooks = this.removeDuplicateBooks(scoredBooks.map(item => item.book));
      const shuffledBooks = this.shuffleArray(uniqueBooks);
      
      console.log(`✨ Selected ${Math.min(count, shuffledBooks.length)} trending books as filler`);
      return shuffledBooks.slice(0, count);
      
    } catch (error) {
      console.error('Error fetching top trending books:', error);
      return [];
    }
  }

  async getBooksByMultipleSubjects(
    subjects: string[], 
    totalBooks: number = 10,
    excludedBookIds: Set<string> = new Set(),
    forceVariety: boolean = false
  ): Promise<Book[]> {
    if (subjects.length === 0) return [];

    console.log(`📚 Fetching varied books from ${subjects.length} subjects: ${subjects.join(', ')}`);
    
    const booksPerSubject = Math.ceil(totalBooks * 1.5 / subjects.length); // Get more for filtering
    
    // Use varied parameters for each subject
    const bookPromises = subjects.map((subject, index) => {
      // Stagger requests slightly to avoid overwhelming the API
      const delay = index * 100;
      return new Promise(resolve => {
        setTimeout(() => {
          resolve(this.searchBooksBySubject(subject, booksPerSubject, 0, forceVariety));
        }, delay);
      });
    });

    try {
      const subjectResults = await Promise.all(bookPromises) as Book[][];
      
      // Flatten and process results
      const allBooks = subjectResults.flat();
      
      // Remove excluded books
      const availableBooks = allBooks.filter(book => !excludedBookIds.has(book.key));
      
      // Enhanced deduplication
      const uniqueBooks = this.removeDuplicateBooks(availableBooks);
      
      // Shuffle for variety
      const shuffledBooks = this.shuffleArray(uniqueBooks);
      
      // Apply quality scoring and selection
      const scoredBooks = shuffledBooks.map(book => ({
        book,
        score: this.calculateBookQualityScore(book)
      }));
      
      // Sort by score and variety
      scoredBooks.sort((a, b) => {
        if (forceVariety) {
          // In variety mode, prefer diverse authors and subjects
          return b.score - a.score;
        }
        return b.score - a.score;
      });
      
      let finalBooks = scoredBooks.slice(0, totalBooks).map(item => item.book);
      
      // **NEW: Fill gaps with trending books if needed**
      const bookGap = totalBooks - finalBooks.length;
      if (bookGap > 0) {
        console.log(`🎲 Filling ${bookGap} book gaps with trending content`);
        const usedBookIds = new Set([
          ...Array.from(excludedBookIds),
          ...finalBooks.map(book => book.key)
        ]);
        
        const fillerBooks = await this.getTopTrendingBooks(bookGap, usedBookIds);
        finalBooks = [...finalBooks, ...fillerBooks];
      }
      
      console.log(`📖 Final book selection: ${finalBooks.length} books from ${subjects.length} subjects (variety mode: ${forceVariety}) ${bookGap > 0 ? `with ${bookGap} trending fillers` : ''}`);
      
      return finalBooks;
    } catch (error) {
      console.error('Error fetching books from multiple subjects:', error);
      return [];
    }
  }

  private calculateBookQualityScore(book: Book): number {
    let score = 0;
    
    // Base score
    score += 1;
    
    // Reading activity bonus
    const totalReads = (book.already_read_count || 0) + (book.currently_reading_count || 0);
    if (totalReads > 1000) score += 3;
    else if (totalReads > 500) score += 2;
    else if (totalReads > 100) score += 1;
    
    // Want to read popularity
    const wantToRead = book.want_to_read_count || 0;
    if (wantToRead > 500) score += 2;
    else if (wantToRead > 100) score += 1;
    
    // Availability bonuses
    if (book.has_fulltext) score += 1;
    if (book.public_scan_b) score += 0.5;
    if (book.lending_edition_s) score += 0.5;
    
    // Title quality (avoid very short or long titles)
    const titleWords = book.title.split(' ').length;
    if (titleWords >= 2 && titleWords <= 8) score += 0.5;
    
    // Edition count (more editions = more popular)
    const editions = book.edition_count || 1;
    if (editions > 10) score += 1;
    else if (editions > 5) score += 0.5;
    
    // Subject richness
    if (book.subject && book.subject.length > 3) score += 0.5;
    
    // Publication era variety bonus
    if (book.first_publish_year) {
      const currentYear = new Date().getFullYear();
      const age = currentYear - book.first_publish_year;
      
      // Slight preference for books from different eras
      if (age > 50 && age < 100) score += 0.3; // Classic literature
      if (age > 20 && age < 50) score += 0.2; // Modern classics
      if (age < 10) score += 0.1; // Contemporary
    }
    
    return score;
  }

  private transformToBook(work: any): Book {
    // Extract first author name
    const authorName = work.authors && work.authors.length > 0 
      ? work.authors[0].name || 'Unknown Author'
      : 'Unknown Author';

    // Get publication year
    const publishYear = work.first_publish_year || null;

    // Create a unique key for the book
    const key = work.key || `book-${work.title?.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}`;

    // Get cover ID for poster
    const coverId = work.cover_id || work.cover_edition_key;

    return {
      key,
      title: work.title || 'Unknown Title',
      authors: work.authors ? work.authors.map((author: any) => ({
        name: author.name || 'Unknown',
        key: author.key || ''
      })) : [],
      first_publish_year: publishYear,
      cover_id: coverId,
      subject: work.subject || [],
      has_fulltext: work.has_fulltext || false,
      edition_count: work.edition_count || 1,
      ia_loaded_id: work.ia_loaded_id || [],
      lending_edition_s: work.lending_edition_s || null,
      public_scan_b: work.public_scan_b || false,
      readinglog_count: work.readinglog_count || 0,
      want_to_read_count: work.want_to_read_count || 0,
      currently_reading_count: work.currently_reading_count || 0,
      already_read_count: work.already_read_count || 0
    };
  }

  getBookCoverUrl(coverId: number | string, size: string = 'M'): string {
    if (!coverId) {
      return 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=450&fit=crop'; // Default book cover
    }
    return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
  }

  getBookUrl(bookKey: string): string {
    return `${this.baseUrl}${bookKey}`;
  }

  private removeDuplicateBooks(books: Book[]): Book[] {
    const seen = new Set<string>();
    return books.filter(book => {
      // Create a normalized identifier
      const normalizedTitle = book.title.toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      
      const authorName = book.authors?.[0]?.name?.toLowerCase() || 'unknown';
      const identifier = `${normalizedTitle}-${authorName}`;
      
      if (seen.has(identifier)) {
        return false;
      }
      seen.add(identifier);
      return true;
    });
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Convert Open Library book to Recommendation format
  bookToRecommendation(book: Book, isRandomFiller: boolean = false): Recommendation {
    const authorNames = book.authors?.map(author => author.name).join(', ') || 'Unknown Author';
    
    return {
      id: book.key,
      title: book.title,
      overview: `By ${authorNames}${book.first_publish_year ? ` (${book.first_publish_year})` : ''}${
        book.subject && book.subject.length > 0 ? ` - ${book.subject.slice(0, 3).join(', ')}` : ''
      }`,
      poster_path: book.cover_id ? this.getBookCoverUrl(book.cover_id, 'M') : '',
      release_date: book.first_publish_year ? `${book.first_publish_year}-01-01` : '',
      vote_average: this.calculateBookRating(book),
      type: 'book' as const,
      authors: authorNames,
      publish_year: book.first_publish_year,
      subjects: book.subject,
      isRandomFiller
    };
  }

  private calculateBookRating(book: Book): number {
    // Use the enhanced quality scoring for rating
    const score = this.calculateBookQualityScore(book);
    
    // Convert score to 1-10 rating scale
    const rating = Math.min(Math.max(score + 3, 1), 10);
    
    return Math.round(rating * 10) / 10; // Round to 1 decimal place
  }

  // Reset variety tracking
  resetVarietyTracking(): void {
    console.log('🔄 Resetting book variety tracking');
    
    // Don't clear immediately - let variety accumulate
    if (this.usedOffsets.size > 20) {
      this.usedOffsets.clear();
    }
    
    if (this.usedSorts.size > 3) {
      this.usedSorts.clear();
    }
  }
}