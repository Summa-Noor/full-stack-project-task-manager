/**
 * useDebounce: returns `value` only after it stopped changing for `delay` ms.
 * Why: the search box would otherwise call the API on every key press.
 * Used by: pages/Tasks.jsx
 */
import { useEffect, useState } from "react";

export const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // restart the timer if value changes again
  }, [value, delay]);
  return debounced;
};
