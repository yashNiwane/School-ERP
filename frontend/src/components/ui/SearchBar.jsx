import React from 'react';
import { Search, X } from 'lucide-react';
import './SearchBar.css';

export const SearchBar = ({ value, onChange, placeholder = 'Search...' }) => (
  <div className="search-bar-wrap">
    <Search size={15} className="search-bar-icon" />
    <input
      type="text"
      className="search-bar-input"
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
    />
    {value && (
      <button className="search-bar-clear" onClick={() => onChange('')}>
        <X size={14} />
      </button>
    )}
  </div>
);
