export function safeImage(url: string) {
  const value = url.trim();
  if (!value) return '';
  if (value.startsWith('/uploads/')) {
    const name = value.slice('/uploads/'.length);
    if (!name || name.includes('..') || name.includes('/') || name.includes('\\')) return '';
    return `/uploads/${name}`;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {
    return '';
  }
  return '';
}
