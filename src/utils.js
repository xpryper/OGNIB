const BINGO_URL = /([([]?)(https:\/\/bingocash\.onelink\.me\/[^\s<>"']*)/g;
const TRAILING = /[()[\].,;:!?]+$/;
const BASE = 'https://bingocash.onelink.me/';

export const parseBingoLink = (text) => {
  const url = [...text.matchAll(BINGO_URL)]
    .map((m) => m[2].replace(TRAILING, ''))
    .find((found) => found.length > BASE.length);
  if (!url) return null;

  const note = text
    .replace(BINGO_URL, (match, bracket, found) => (found.replace(TRAILING, '') === url ? '' : match))
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');

  const hasContent = /[\p{L}\p{N}\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(note);
  return { url, note: hasContent ? note : '' };
};

export const formatTime = (timestamp, now = new Date()) => {
  if (!timestamp) return 'Gerade eben';
  const date = new Date(timestamp.seconds * 1000);
  const diffMinutes = Math.floor((now - date) / 1000 / 60);
  if (diffMinutes < 1) return 'Gerade eben';
  if (diffMinutes < 60) return `${diffMinutes} min`;

  const time = date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  if (date.toDateString() === now.toDateString()) return time;

  // Kalendertag statt "minus 24 Stunden", damit die Zeitumstellung nicht stört
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return `Gestern, ${time}`;

  const day = date.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' })
  });
  return `${day}, ${time}`;
};
