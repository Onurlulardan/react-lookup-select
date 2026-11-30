import React, { useRef } from 'react';

/**
 * Search input for filtering records
 */
interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  label?: string;
  clearLabel?: string;
  onClear?: () => void;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className,
  label = 'Search records',
  clearLabel = 'Clear filters',
  onClear,
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className={`lookup-select__search ${className || ''}`}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="lookup-select__search-input"
        aria-label={label}
        data-autofocus
      />
      {value && onClear ? (
        <button type="button" className="lookup-select__search-clear" aria-label={clearLabel} onClick={() => {
          inputRef.current?.focus();
          onClear();
        }}>
          ×
        </button>
      ) : <div className="lookup-select__search-icon" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" />
        </svg>
      </div>}
    </div>
  );
}
