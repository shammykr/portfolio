const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Escapes text and turns **bold** into <strong>. Used for experience bullets. */
export function inlineMarkdown(s: string): string {
  return escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

export function formatMonth(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** Colours for the language dot, matching GitHub's linguist colours. */
export const languageColors: Record<string, string> = {
  Python: '#3572A5',
  Go: '#00ADD8',
  'C++': '#f34b7d',
  C: '#555555',
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Java: '#b07219',
  Kotlin: '#A97BFF',
  TLA: '#4b0079',
  HTML: '#e34c26',
  'Jupyter Notebook': '#DA5B0B',
  MATLAB: '#e16737',
  Swift: '#F05138',
  Shell: '#89e051',
};
