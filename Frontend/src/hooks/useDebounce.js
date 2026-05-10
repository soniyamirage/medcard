import { useEffect, useState, useRef } from 'react';

/**
 * Custom hook for debouncing values
 * Returns debounced value after specified delay
 * @param {*} value - The value to debounce
 * @param {number} delay - Delay in milliseconds (default: 600ms)
 * @returns {*} Debounced value
 */
export const useDebounce = (value, delay = 600) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

/**
 * Custom hook for debouncing async functions.
 * Returns a STABLE function reference (does not change between renders),
 * so it is safe to use as a useEffect dependency without causing infinite loops.
 *
 * @param {Function} callback - Async function to debounce
 * @param {number} delay - Delay in milliseconds (default: 600ms)
 * @returns {Function} Stable debounced function
 */
export const useDebouncedCallback = (callback, delay = 600) => {
  const timeoutRef = useRef(null);
  // Always keep a ref to the latest callback so the stable wrapper calls it
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  // Build the stable debounced function exactly once
  const stableFnRef = useRef(null);
  if (!stableFnRef.current) {
    stableFnRef.current = (...args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    };
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return stableFnRef.current;
};
