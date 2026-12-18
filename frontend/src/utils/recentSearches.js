// Remembers the commuter's last 5 searches in this browser (localStorage),
// so the Home dashboard can offer them again with one tap.
const KEY = 'routeit_recent_searches';

export function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function addRecentSearch(origin, destination) {
  const item = { originId: origin.id, originName: origin.name, destinationId: destination.id, destinationName: destination.name };
  const rest = getRecentSearches().filter((s) => !(s.originId === item.originId && s.destinationId === item.destinationId));
  localStorage.setItem(KEY, JSON.stringify([item, ...rest].slice(0, 5)));
}

export function clearRecentSearches() {
  localStorage.removeItem(KEY);
}
