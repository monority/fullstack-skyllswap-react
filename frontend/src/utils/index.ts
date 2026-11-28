export const parseCommaSeparated = (text: string): string[] =>
  text
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

export const truncateText = (
  text: string | null | undefined,
  maxLength = 50
): string => {
  if (!text || text.length <= maxLength) return text ?? '';
  return `${text.slice(0, maxLength)}...`;
};
