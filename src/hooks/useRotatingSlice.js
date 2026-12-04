import { useEffect, useState } from "react";

/**
 * Fait glisser une fenêtre de `size` éléments sur `items`, un élément à la fois,
 * puis revient au début. La grille garde toujours sa forme : quand la liste est
 * plus courte que la fenêtre, rien ne défile.
 */
export default function useRotatingSlice(items, size, intervalMs = 5000) {
  const total = items.length;
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (total <= size) {
      setOffset(0);
      return undefined;
    }
    const id = setInterval(() => setOffset((current) => (current + 1) % total), intervalMs);
    return () => clearInterval(id);
  }, [total, size, intervalMs]);

  if (total === 0) return [];

  const visible = Math.min(size, total);
  const start = total <= size ? 0 : offset % total;
  return Array.from({ length: visible }, (_, index) => items[(start + index) % total]);
}