import { describe, it, expect } from 'vitest';
import { parseCommaSeparated, truncateText } from '../utils';

describe('parseCommaSeparated', () => {
  it('should parse comma separated values', () => {
    expect(parseCommaSeparated('React, Node.js, Python')).toEqual([
      'React',
      'Node.js',
      'Python',
    ]);
  });

  it('should trim whitespace', () => {
    expect(parseCommaSeparated('React , Node.js , Python')).toEqual([
      'React',
      'Node.js',
      'Python',
    ]);
  });

  it('should filter empty values', () => {
    expect(parseCommaSeparated('React, , Python')).toEqual(['React', 'Python']);
  });

  it('should return empty array for empty string', () => {
    expect(parseCommaSeparated('')).toEqual([]);
  });
});

describe('truncateText', () => {
  it('should truncate long text', () => {
    expect(truncateText('This is a very long text', 10)).toBe('This is a ...');
  });

  it('should not truncate short text', () => {
    expect(truncateText('Short', 10)).toBe('Short');
  });

  it('should handle null input', () => {
    expect(truncateText(null, 10)).toBe('');
  });

  it('should handle undefined input', () => {
    expect(truncateText(undefined, 10)).toBe('');
  });

  it('should truncate text with default maxLength', () => {
    const longText = 'a'.repeat(60);
    const result = truncateText(longText);
    expect(result.length).toBeGreaterThan(0);
    expect(result.endsWith('...')).toBe(true);
  });
});
