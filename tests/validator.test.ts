import { describe, it, expect } from 'vitest';
import { isValidUrl, generateShortCode, generateUniqueCode } from '../src/validator';

describe('isValidUrl', () => {
  it('принимает корректные HTTP/HTTPS URL', () => {
    expect(isValidUrl('https://example.com')).toBe(true);
    expect(isValidUrl('http://example.com/path')).toBe(true);
  });

  it('отклоняет некорректные URL', () => {
    expect(isValidUrl('ftp://example.com')).toBe(false);
    expect(isValidUrl('not-a-url')).toBe(false);
    expect(isValidUrl('')).toBe(false);
  });
});

describe('generateShortCode', () => {
  it('генерирует 6-символьный код', () => {
    const code = generateShortCode();
    expect(code).toHaveLength(6);
    expect(code).toMatch(/^[a-z0-9]+$/);
  });
});

describe('generateUniqueCode', () => {
  it('генерирует код, которого нет в наборе', () => {
    const existing = new Set(['abc123', 'def456']);
    const code = generateUniqueCode(existing);
    expect(existing.has(code)).toBe(false);
  });
});