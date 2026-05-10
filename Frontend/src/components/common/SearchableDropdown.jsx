import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, X, Loader2 } from "lucide-react";

/**
 * SearchableDropdown - A Tailwind-styled reusable searchable select component.
 *
 * Props:
 *   label       - Field label text
 *   name        - Field name attribute
 *   value       - Selected option value to track internally
 *   onChange    - Callback: (value) => void  – receives the selected option's value
 *   options     - Array of { value, label } objects
 *   placeholder - Placeholder text (default: "Select...")
 *   error       - Error message string
 *   required    - Show required asterisk
 *   loading     - Show a loading spinner instead of options
 *   loadError   - Error string shown when options failed to load
 *   disabled    - Disable the control
 *   icon        - Optional leading icon element
 */
const SearchableDropdown = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  error,
  required = false,
  loading = false,
  loadError = "",
  disabled = false,
  icon,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto-focus search when opening
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const selectedOption = options.find((o) => String(o.value) === String(value));
  const displayLabel = selectedOption ? selectedOption.label : "";

  const filteredOptions = options.filter((o) =>
    o.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen((prev) => !prev);
    setSearchTerm("");
  };

  const handleSelect = (option) => {
    onChange(option.value);
    setIsOpen(false);
    setSearchTerm("");
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange("");
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div className="w-full relative" ref={containerRef}>
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-secondary-700 mb-1.5">
          {label}
          {required && <span className="text-error-500 ml-0.5">*</span>}
        </label>
      )}

      {/* Trigger */}
      <div
        className={`
          relative flex items-center w-full px-4 py-2.5 rounded-lg border cursor-pointer
          transition-colors bg-white select-none
          ${disabled ? "bg-secondary-50 cursor-not-allowed opacity-60" : ""}
          ${error
            ? "border-error-500 focus-within:border-error-500 focus-within:ring-error-500"
            : "border-secondary-300 focus-within:border-primary-500 focus-within:ring-primary-500"
          }
          ${isOpen ? "ring-2 ring-offset-0 border-primary-500 ring-primary-500" : ""}
        `}
        onClick={handleToggle}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        {/* Leading icon */}
        {icon && (
          <span className="mr-2 text-secondary-400 flex items-center flex-shrink-0">
            {icon}
          </span>
        )}

        {/* Display text */}
        <span
          className={`flex-1 truncate text-sm ${
            displayLabel ? "text-gray-900" : "text-secondary-400"
          }`}
        >
          {loading ? "Loading qualifications..." : displayLabel || placeholder}
        </span>

        {/* Right icons */}
        <span className="flex items-center gap-1 ml-2 flex-shrink-0">
          {loading && (
            <Loader2 className="w-4 h-4 text-secondary-400 animate-spin" />
          )}
          {!loading && value && !disabled && (
            <X
              className="w-4 h-4 text-secondary-400 hover:text-secondary-600"
              onClick={handleClear}
            />
          )}
          {!loading && (
            <ChevronDown
              className={`w-4 h-4 text-secondary-400 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          )}
        </span>
      </div>

      {/* Dropdown panel */}
      {isOpen && !disabled && (
        <div
          className="absolute z-50 w-full bg-white border border-secondary-200 rounded-lg shadow-lg mt-1 overflow-hidden"
          role="listbox"
        >
          {/* Search input */}
          <div className="p-2 border-b border-secondary-100 sticky top-0 bg-white">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-secondary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Search qualifications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          {/* Options list */}
          <div className="overflow-y-auto" style={{ maxHeight: "240px" }}>
            {loadError ? (
              <div className="px-4 py-3 text-sm text-error-600 text-center">
                {loadError}
              </div>
            ) : loading ? (
              <div className="px-4 py-3 text-sm text-secondary-500 text-center flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading...
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="px-4 py-3 text-sm text-secondary-500 text-center">
                No qualifications found
                {searchTerm && (
                  <span className="block text-xs mt-0.5 text-secondary-400">
                    Try a different search term
                  </span>
                )}
              </div>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = String(option.value) === String(value);
                return (
                  <div
                    key={option.value}
                    role="option"
                    aria-selected={isSelected}
                    className={`
                      px-4 py-2.5 text-sm cursor-pointer flex items-center justify-between
                      transition-colors
                      ${
                        isSelected
                          ? "bg-primary-50 text-primary-700 font-medium"
                          : "text-gray-800 hover:bg-secondary-50"
                      }
                    `}
                    onClick={() => handleSelect(option)}
                  >
                    <span>{option.label}</span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 ml-2" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Error / helper */}
      {error && <p className="mt-1.5 text-sm text-error-600">{error}</p>}
    </div>
  );
};

export default SearchableDropdown;
