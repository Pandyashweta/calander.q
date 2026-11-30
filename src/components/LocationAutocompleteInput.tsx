import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Search } from 'lucide-react';
import {
  LocationSuggestion,
  ResolvedLocation,
  suggestLocations,
} from '../services/weatherService';

interface LocationAutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelectLocation: (loc: ResolvedLocation) => void;
  onSubmitText: (query: string) => void;
  placeholder?: string;
  buttonLabel?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  clearOnSelect?: boolean;
}

const INSTANT_CITIES: LocationSuggestion[] = [
  { name: 'Ahmedabad', admin1: 'Gujarat', country: 'India', formattedAddress: 'Ahmedabad, Gujarat, India', lat: 23.0225, lng: 72.5714 },
  { name: 'Vadodara', admin1: 'Gujarat', country: 'India', formattedAddress: 'Vadodara, Gujarat, India', lat: 22.3072, lng: 73.1812 },
  { name: 'Surat', admin1: 'Gujarat', country: 'India', formattedAddress: 'Surat, Gujarat, India', lat: 21.1702, lng: 72.8311 },
  { name: 'Rajkot', admin1: 'Gujarat', country: 'India', formattedAddress: 'Rajkot, Gujarat, India', lat: 22.3039, lng: 70.8022 },
  { name: 'Gandhinagar', admin1: 'Gujarat', country: 'India', formattedAddress: 'Gandhinagar, Gujarat, India', lat: 23.2156, lng: 72.6369 },
  { name: 'Mumbai', admin1: 'Maharashtra', country: 'India', formattedAddress: 'Mumbai, Maharashtra, India', lat: 19.076, lng: 72.8777 },
  { name: 'New Delhi', admin1: 'Delhi', country: 'India', formattedAddress: 'New Delhi, Delhi, India', lat: 28.6139, lng: 77.209 },
  { name: 'Bengaluru', admin1: 'Karnataka', country: 'India', formattedAddress: 'Bengaluru, Karnataka, India', lat: 12.9716, lng: 77.5946 },
  { name: 'Hyderabad', admin1: 'Telangana', country: 'India', formattedAddress: 'Hyderabad, Telangana, India', lat: 17.385, lng: 78.4867 },
  { name: 'Pune', admin1: 'Maharashtra', country: 'India', formattedAddress: 'Pune, Maharashtra, India', lat: 18.5204, lng: 73.8567 },
  { name: 'Chennai', admin1: 'Tamil Nadu', country: 'India', formattedAddress: 'Chennai, Tamil Nadu, India', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', admin1: 'West Bengal', country: 'India', formattedAddress: 'Kolkata, West Bengal, India', lat: 22.5726, lng: 88.3639 },
  { name: 'Jaipur', admin1: 'Rajasthan', country: 'India', formattedAddress: 'Jaipur, Rajasthan, India', lat: 26.9124, lng: 75.7873 },
  { name: 'Varanasi', admin1: 'Uttar Pradesh', country: 'India', formattedAddress: 'Varanasi, Uttar Pradesh, India', lat: 25.3176, lng: 82.9739 },
  { name: 'Vijayawada', admin1: 'Andhra Pradesh', country: 'India', formattedAddress: 'Vijayawada, Andhra Pradesh, India', lat: 16.5062, lng: 80.648 },
  { name: 'Visakhapatnam', admin1: 'Andhra Pradesh', country: 'India', formattedAddress: 'Visakhapatnam, Andhra Pradesh, India', lat: 17.6868, lng: 83.2185 },
  { name: 'Vapi', admin1: 'Gujarat', country: 'India', formattedAddress: 'Vapi, Gujarat, India', lat: 20.3893, lng: 72.9106 },
  { name: 'Valsad', admin1: 'Gujarat', country: 'India', formattedAddress: 'Valsad, Gujarat, India', lat: 20.5992, lng: 72.9342 },
  { name: 'London', admin1: 'England', country: 'United Kingdom', formattedAddress: 'London, United Kingdom', lat: 51.5074, lng: -0.1278 },
  { name: 'New York', admin1: 'New York', country: 'United States', formattedAddress: 'New York, NY, USA', lat: 40.7128, lng: -74.006 },
  { name: 'San Francisco', admin1: 'California', country: 'United States', formattedAddress: 'San Francisco, CA, USA', lat: 37.7749, lng: -122.4194 },
  { name: 'Los Angeles', admin1: 'California', country: 'United States', formattedAddress: 'Los Angeles, CA, USA', lat: 34.0522, lng: -118.2437 },
  { name: 'Chicago', admin1: 'Illinois', country: 'United States', formattedAddress: 'Chicago, IL, USA', lat: 41.8781, lng: -87.6298 },
  { name: 'Toronto', admin1: 'Ontario', country: 'Canada', formattedAddress: 'Toronto, Ontario, Canada', lat: 43.6532, lng: -79.3832 },
  { name: 'Vancouver', admin1: 'British Columbia', country: 'Canada', formattedAddress: 'Vancouver, British Columbia, Canada', lat: 49.2827, lng: -123.1207 },
  { name: 'Dubai', admin1: 'Dubai', country: 'United Arab Emirates', formattedAddress: 'Dubai, UAE', lat: 25.2048, lng: 55.2708 },
  { name: 'Singapore', admin1: '', country: 'Singapore', formattedAddress: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Tokyo', admin1: 'Tokyo', country: 'Japan', formattedAddress: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503 },
  { name: 'Sydney', admin1: 'New South Wales', country: 'Australia', formattedAddress: 'Sydney, Australia', lat: -33.8688, lng: 151.2093 },
  { name: 'Paris', admin1: 'Île-de-France', country: 'France', formattedAddress: 'Paris, France', lat: 48.8566, lng: 2.3522 },
  { name: 'Berlin', admin1: 'Berlin', country: 'Germany', formattedAddress: 'Berlin, Germany', lat: 52.52, lng: 13.405 },
  { name: 'Vienna', admin1: 'Vienna', country: 'Austria', formattedAddress: 'Vienna, Austria', lat: 48.2082, lng: 16.3738 },
];

function filterInstantCities(query: string): LocationSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const startsWith: LocationSuggestion[] = [];
  const includes: LocationSuggestion[] = [];
  for (const item of INSTANT_CITIES) {
    const nameLower = item.name.toLowerCase();
    if (nameLower.startsWith(q)) {
      startsWith.push(item);
    } else if (item.formattedAddress.toLowerCase().includes(q)) {
      includes.push(item);
    }
  }
  return [...startsWith, ...includes].slice(0, 6);
}

export const LocationAutocompleteInput: React.FC<LocationAutocompleteInputProps> = ({
  value,
  onChange,
  onSelectLocation,
  onSubmitText,
  placeholder = 'Search city or location...',
  buttonLabel = 'Set',
  disabled = false,
  size = 'sm',
  clearOnSelect = true,
}) => {
  const [focused, setFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, []);

  useEffect(() => {
    const trimmed = value.trim();
    if (!focused || !trimmed) {
      setSuggestions([]);
      setSearching(false);
      setActiveIndex(-1);
      return;
    }

    const instant = filterInstantCities(trimmed);
    setSuggestions(instant);
    setActiveIndex(-1);

    if (trimmed.length < 2) {
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);

    const timer = window.setTimeout(async () => {
      try {
        const remote = await suggestLocations(trimmed, controller.signal);
        if (controller.signal.aborted) return;
        if (remote.length > 0) {
          setSuggestions(remote);
        } else {
          setSuggestions(instant);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [value, focused]);

  const handlePick = (item: LocationSuggestion) => {
    setFocused(false);
    setSuggestions([]);
    setActiveIndex(-1);
    onSelectLocation({
      name: item.name,
      formattedAddress: item.formattedAddress,
      lat: item.lat,
      lng: item.lng,
    });
    if (clearOnSelect) {
      onChange('');
    } else {
      onChange(item.formattedAddress);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      handlePick(suggestions[activeIndex]);
      return;
    }
    const trimmed = value.trim();
    if (!trimmed) return;
    setFocused(false);
    setSuggestions([]);
    onSubmitText(trimmed);
    if (clearOnSelect) {
      onChange('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!focused || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setFocused(false);
    }
  };

  const showDropdown = focused && value.trim().length > 0 && (suggestions.length > 0 || searching);
  const isMd = size === 'md';

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        className={isMd ? 'flex flex-col sm:flex-row gap-2' : 'flex items-center gap-1.5'}
      >
        <div className="relative flex-1 min-w-0">
          <Search
            className={`${
              isMd ? 'w-3.5 h-3.5 left-3' : 'w-3 h-3 left-2.5'
            } text-[#9A9A9A] dark:text-[#71717A] absolute top-1/2 -translate-y-1/2 pointer-events-none`}
          />
          <input
            type="text"
            value={value}
            onFocus={() => setFocused(true)}
            onChange={(e) => {
              onChange(e.target.value);
              setFocused(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            className={
              isMd
                ? 'w-full h-[36px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md pl-8 pr-8 text-[13px] text-[#18181B] dark:text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#18181B] dark:focus:border-[#A1A1AA]'
                : 'w-full h-[30px] pl-7 pr-6 rounded-md border border-[#E2E2E2] dark:border-[#2E2E36] bg-white dark:bg-[#111114] text-[12px] text-[#1A1A1A] dark:text-[#F4F4F5] placeholder:text-[#A3A3A3] dark:placeholder:text-[#71717A] focus:outline-none focus:border-[#3B9AE1]'
            }
          />
          {searching && (
            <Loader2
              className={`${
                isMd ? 'w-3.5 h-3.5 right-2.5' : 'w-3 h-3 right-2'
              } text-[#9A9A9A] animate-spin absolute top-1/2 -translate-y-1/2 pointer-events-none`}
            />
          )}
        </div>
        <button
          type="submit"
          disabled={!value.trim() || disabled}
          className={
            isMd
              ? 'h-[36px] px-4 rounded-md bg-[#18181B] dark:bg-[#F4F4F5] hover:bg-[#27272A] dark:hover:bg-white disabled:opacity-40 text-white dark:text-[#111114] text-[13px] font-medium cursor-pointer shrink-0 transition-colors'
              : 'h-[30px] px-2.5 rounded-md bg-[#1A1A1A] dark:bg-[#F4F4F5] hover:bg-[#333333] dark:hover:bg-white disabled:opacity-40 text-white dark:text-[#09090B] text-[11.5px] font-medium cursor-pointer shrink-0 transition-colors'
          }
        >
          {buttonLabel}
        </button>
      </form>

      {showDropdown && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1 z-[60] rounded-lg border border-[#E2E2E2] dark:border-[#2E2E36] bg-white dark:bg-[#18181E] shadow-lg overflow-hidden max-h-[220px] overflow-y-auto cal-scroll"
        >
          {suggestions.length === 0 && searching ? (
            <div className="px-3 py-2 text-[11.5px] text-[#7A7A7A] dark:text-[#A1A1AA] flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Searching locations...</span>
            </div>
          ) : (
            suggestions.map((item, idx) => {
              const subParts = [item.admin1, item.country].filter(
                (v) => Boolean(v && v.toLowerCase() !== item.name.toLowerCase())
              );
              const isHighlighted = idx === activeIndex;
              return (
                <button
                  key={`${item.name}-${item.lat.toFixed(3)}-${item.lng.toFixed(3)}`}
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handlePick(item);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full text-left px-2.5 py-2 flex items-start gap-2 transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'bg-[#F3F4F6] dark:bg-[#25252E]'
                      : 'hover:bg-[#F7F7F7] dark:hover:bg-[#22222A]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-[#8C8C8C] dark:text-[#71717A] mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-medium text-[#18181B] dark:text-[#F4F4F5] truncate">
                      {item.name}
                    </div>
                    {subParts.length > 0 && (
                      <div className="text-[10.5px] text-[#737373] dark:text-[#A1A1AA] truncate">
                        {subParts.join(', ')}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
