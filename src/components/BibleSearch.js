import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { 
  MagnifyingGlassIcon, 
  BookOpenIcon, 
  HeartIcon,
  ShareIcon,
  SparklesIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const BibleSearch = () => {
  const { user, addFavoriteVerse } = useUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBook, setSelectedBook] = useState('all');
  const [searchType, setSearchType] = useState('keyword'); // keyword, reference

  // Sample Bible verses for demonstration
  const sampleVerses = [
    {
      id: 1,
      text: "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, to give you hope and a future.",
      reference: "Jeremiah 29:11",
      book: "Jeremiah"
    },
    {
      id: 2,
      text: "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
      reference: "Proverbs 3:5-6",
      book: "Proverbs"
    },
    {
      id: 3,
      text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.",
      reference: "Romans 8:28",
      book: "Romans"
    },
    {
      id: 4,
      text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
      reference: "Joshua 1:9",
      book: "Joshua"
    },
    {
      id: 5,
      text: "The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul.",
      reference: "Psalm 23:1-3",
      book: "Psalms"
    },
    {
      id: 6,
      text: "Cast all your anxiety on him because he cares for you.",
      reference: "1 Peter 5:7",
      book: "1 Peter"
    },
    {
      id: 7,
      text: "I can do all this through him who gives me strength.",
      reference: "Philippians 4:13",
      book: "Philippians"
    },
    {
      id: 8,
      text: "But those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.",
      reference: "Isaiah 40:31",
      book: "Isaiah"
    }
  ];

  const bibleBooks = [
    'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth',
    '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles', 'Ezra', 'Nehemiah',
    'Esther', 'Job', 'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Songs', 'Isaiah', 'Jeremiah',
    'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah',
    'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi', 'Matthew', 'Mark', 'Luke',
    'John', 'Acts', 'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians',
    'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy', '2 Timothy',
    'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter', '1 John', '2 John', '3 John',
    'Jude', 'Revelation'
  ];

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      let results = sampleVerses;
      
      if (searchType === 'keyword') {
        results = sampleVerses.filter(verse => 
          verse.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
          verse.reference.toLowerCase().includes(searchQuery.toLowerCase())
        );
      } else {
        results = sampleVerses.filter(verse => 
          verse.reference.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      if (selectedBook !== 'all') {
        results = results.filter(verse => verse.book === selectedBook);
      }

      setSearchResults(results);
      setIsLoading(false);
    }, 1000);
  };

  const handleAddToFavorites = (verse) => {
    addFavoriteVerse({
      text: verse.text,
      reference: verse.reference
    });
  };

  const isFavorite = (verse) => {
    return user.favoriteVerses.some(fav => fav.reference === verse.reference);
  };

  const popularSearches = [
    'love', 'faith', 'hope', 'strength', 'peace', 'joy', 'wisdom', 'forgiveness'
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Bible Search
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Discover God's word through powerful search and exploration
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
          <form onSubmit={handleSearch} className="space-y-4">
            {/* Search Type Toggle */}
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setSearchType('keyword')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  searchType === 'keyword'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                Keyword Search
              </button>
              <button
                type="button"
                onClick={() => setSearchType('reference')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  searchType === 'reference'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                Reference Search
              </button>
            </div>

            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              {/* Search Input */}
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchType === 'keyword' ? 'Search for verses about love, faith, hope...' : 'Search by reference (e.g., John 3:16)'}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Book Filter */}
              <div className="relative">
                <select
                  value={selectedBook}
                  onChange={(e) => setSelectedBook(e.target.value)}
                  className="appearance-none bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-3 pr-8 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">All Books</option>
                  {bibleBooks.map(book => (
                    <option key={book} value={book}>{book}</option>
                  ))}
                </select>
                <ChevronDownIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>

              {/* Search Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <MagnifyingGlassIcon className="w-5 h-5" />
                    <span>Search</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Popular Searches */}
          <div className="mt-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Popular searches:</p>
            <div className="flex flex-wrap gap-2">
              {popularSearches.map(term => (
                <button
                  key={term}
                  onClick={() => setSearchQuery(term)}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Favorite Verses */}
        {user.favoriteVerses.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
              <HeartSolidIcon className="w-5 h-5 text-red-500" />
              <span>Your Favorite Verses</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {user.favoriteVerses.slice(0, 4).map(verse => (
                <div key={verse.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-gray-900 dark:text-white text-sm mb-2 italic">"{verse.text}"</p>
                  <p className="text-primary-600 dark:text-primary-400 font-medium text-sm">— {verse.reference}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Search Results ({searchResults.length})
            </h2>
            {searchResults.map(verse => (
              <div key={verse.id} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <blockquote className="text-lg text-gray-900 dark:text-white leading-relaxed mb-3 italic">
                      "{verse.text}"
                    </blockquote>
                    <cite className="text-primary-600 dark:text-primary-400 font-medium">
                      — {verse.reference}
                    </cite>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => handleAddToFavorites(verse)}
                      className={`p-2 rounded-lg transition-colors duration-200 ${
                        isFavorite(verse)
                          ? 'text-red-500 bg-red-50 dark:bg-red-900/20'
                          : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                      }`}
                      title={isFavorite(verse) ? 'Already in favorites' : 'Add to favorites'}
                    >
                      {isFavorite(verse) ? (
                        <HeartSolidIcon className="w-5 h-5" />
                      ) : (
                        <HeartIcon className="w-5 h-5" />
                      )}
                    </button>
                    <button className="p-2 text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200">
                      <ShareIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {searchQuery && searchResults.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <BookOpenIcon className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No verses found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try adjusting your search terms or explore different books of the Bible.
            </p>
          </div>
        )}

        {/* Initial State */}
        {!searchQuery && searchResults.length === 0 && (
          <div className="text-center py-12">
            <SparklesIcon className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Discover God's Word
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Search through thousands of Bible verses to find inspiration, guidance, and wisdom.
            </p>
            <button
              onClick={() => document.querySelector('input[type="text"]').focus()}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors duration-200"
            >
              <MagnifyingGlassIcon className="w-5 h-5" />
              <span>Start Searching</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BibleSearch;
