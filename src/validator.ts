export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function generateShortCode(): string {
  return Math.random().toString(36).substring(2, 8);
}

export function generateUniqueCode(existingCodes: Set<string>): string {
  let code: string;
  let attempts = 0;
  const maxAttempts = 10;
  
  do {
    code = generateShortCode();
    attempts++;
    if (attempts > maxAttempts) {
      throw new Error('Не удалось сгенерировать уникальный код');
    }
  } while (existingCodes.has(code));
  
  return code;
}