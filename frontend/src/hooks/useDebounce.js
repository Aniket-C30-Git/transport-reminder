import { useEffect, useState } from "react";

// Returns the value only after the user stops changing it for `delay` ms.
// This avoids calling the server on every key press.
export default function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}