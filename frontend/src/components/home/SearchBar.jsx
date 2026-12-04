import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronDown, MapPin } from 'lucide-react';

const CATEGORIES = [
  'All Categories',
  'Cars',
  'SUVs',
  'Trucks',
  'Motorcycles',
  'Scooters',
  'Electric Vehicles',
  'Bicycles',
  'Commercial',
];

const SearchBar = () => {
  const navigate = useNavigate();
  const [keyword,  setKeyword]  = useState('');
  const [category, setCategory] = useState('All Categories');
  const [location, setLocation] = useState('');
  const [mode,     setMode]     = useState('buy'); // 'buy' | 'rent'

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim())                        params.set('q',        keyword.trim());
    if (category !== 'All Categories')         params.set('category', category);
    if (location.trim())                       params.set('location', location.trim());
    const target = mode === 'rent' ? '/rent' : '/buy';
    navigate(`${target}?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="bg-white rounded-xl shadow-hero overflow-hidden"
      role="search"
      aria-label="Vehicle search"
    >
      {/* Mode tabs */}
      <div className="flex border-b border-neutral-100">
        {['buy', 'rent'].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`flex-1 py-2.5 text-sm font-semibold capitalize transition-colors ${
              mode === m
                ? 'text-brand-600 border-b-2 border-brand-600 bg-white'
                : 'text-neutral-500 hover:text-neutral-700 bg-neutral-50'
            }`}
          >
            {m === 'buy' ? 'Buy a Vehicle' : 'Rent a Vehicle'}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="flex flex-col sm:flex-row">
        {/* Keyword */}
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Make, model or keyword…"
            aria-label="Search keyword"
            className="w-full pl-11 pr-4 py-4 text-sm text-neutral-900 placeholder:text-neutral-400
                       border-0 border-r border-neutral-100 focus:outline-none focus:ring-0"
          />
        </div>

        {/* Category */}
        <div className="relative sm:w-44">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Vehicle category"
            className="w-full appearance-none pl-4 pr-8 py-4 text-sm text-neutral-700 bg-white
                       border-0 border-r border-neutral-100 focus:outline-none focus:ring-0 cursor-pointer"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
        </div>

        {/* Location */}
        <div className="relative sm:w-44">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City or ZIP…"
            aria-label="Location"
            className="w-full pl-10 pr-4 py-4 text-sm text-neutral-700 placeholder:text-neutral-400
                       border-0 focus:outline-none focus:ring-0"
          />
        </div>

        {/* Search button */}
        <button
          type="submit"
          className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700
                     text-white font-semibold text-sm px-6 py-4 transition-colors duration-150
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          aria-label="Search vehicles"
        >
          <Search className="h-4 w-4" />
          <span>Search</span>
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
