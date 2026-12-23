/**
 * Icônes SVG tracées à la main, dans un carré de 24 × 24.
 */

const ICONS = {
  say: '<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-8l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z"/><path d="M8 9h8M8 12h5"/>',
  fav: '<path d="M6.5 3.5h11a1 1 0 0 1 1 1V21l-6.5-4.5L5.5 21V4.5a1 1 0 0 1 1-1z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.6h.01"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  speak: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  flame:
    '<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.1 2-5 3.5-6.6.3 1.6 1 2.6 2 3.1C10.4 7.6 11.8 5 14.5 3c-.3 2.7.6 4.4 2 6 1.4 1.5 2.5 3.1 2.5 5.4C19 18.2 15.9 21 12 21z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pen: '<path d="M4 20l4.2-1 10.3-10.3a2 2 0 0 0 0-2.8l-.4-.4a2 2 0 0 0-2.8 0L5 15.8z"/>',
  down: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>',
  minus: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>',
  cards: '<rect x="3.5" y="7" width="12.5" height="14" rx="2"/><path d="M8 3.5h10.5a2 2 0 0 1 2 2V17"/>',
  mix: '<path d="M3.5 7H7c4.6 0 5.4 10 10 10h3.5M3.5 17H7c1.5 0 2.6-1 3.4-2.5M13.6 9.5C14.4 8 15.5 7 17 7h3.5"/><path d="M18 4.5L20.5 7 18 9.5M18 14.5l2.5 2.5-2.5 2.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
  book: '<path d="M12 6.5C10 5 7.4 4.5 3.5 4.6v13c3.9-.1 6.5.4 8.5 1.9 2-1.5 4.6-2 8.5-1.9v-13c-3.9-.1-6.5.4-8.5 1.9z"/><path d="M12 6.5v13"/>',
  blank: '<path d="M3.5 7.5h17M3.5 16.5H7M17 16.5h3.5"/><path d="M9.5 18h5"/>',
  case: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/>',
  syn: '<path d="M5 9.5c2.2-1.7 4.3-1.7 7 0s4.8 1.7 7 0M5 15.5c2.2-1.7 4.3-1.7 7 0s4.8 1.7 7 0"/>',
  doc: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
};

export const icon = (n, cls) =>
  `<svg class="ico${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
