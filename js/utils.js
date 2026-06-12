/* ============================================
   THE KHANS' — SHARED UTILITIES
   Used across all pages
   ============================================ */

const STORAGE_KEY = 'khans_visitor_name';

/**
 * Save visitor name to localStorage
 */
function saveName(name) {
  localStorage.setItem(STORAGE_KEY, name.trim());
}

/**
 * Get visitor name from localStorage
 * Returns null if not set
 */
function getName() {
  return localStorage.getItem(STORAGE_KEY);
}

/**
 * Clear saved name
 */
function clearName() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Generate time-based greeting
 * Returns: "Good morning" / "Good afternoon" /
 *          "Good evening" / "Good night"
 */
function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5  && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

/**
 * Get full personalised greeting string
 * e.g. "Good afternoon, Aleeza"
 */
function getPersonalisedGreeting(name) {
  return `${getGreeting()}, ${name}`;
}

/**
 * Format a date string nicely
 * e.g. "10 April 2024"
 */
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/**
 * Capitalise first letter of each word
 */
function titleCase(str) {
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Debounce — prevents function firing too often
 */
function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}