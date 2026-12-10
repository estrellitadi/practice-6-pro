export function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function createElement<T extends HTMLElement>(
  tag: string,
  className?: string,
  textContent?: string
): T {
  const element = document.createElement(tag) as T;
  if (className) element.className = className;
  if (textContent !== undefined) element.textContent = textContent;
  return element;
}