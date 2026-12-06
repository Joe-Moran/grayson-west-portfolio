import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('contains keyboard focus and restores focus, scrolling, and background state on dismissal', () => {
  const source = readFileSync('src/components/LightboxGlobal.astro', 'utf8');
  const markup = source.slice(source.indexOf('<div id="lightbox-root"'), source.indexOf('<style>'));
  const script = source.match(/<script type="module">([\s\S]*?)<\/script>/)![1];
  document.body.innerHTML = '<main><button data-lightbox-src="/example.webp" data-lightbox-alt="Example artwork">Enlarge</button></main><aside>Other content</aside>' + markup;
  const aside = document.querySelector('aside')!;
  aside.inert = true;
  document.body.style.overflow = 'auto';
  new Function(script)();
  window.dispatchEvent(new Event('DOMContentLoaded'));
  const trigger = document.querySelector('main button') as HTMLButtonElement;
  const close = document.querySelector('.lb-close') as HTMLButtonElement;
  const root = document.getElementById('lightbox-root')!;
  trigger.focus();
  trigger.click();
  expect(root.hidden).toBe(false);
  expect(document.activeElement).toBe(close);
  expect(document.querySelector('main')!.inert).toBe(true);
  expect(document.querySelector('[role="dialog"]')).toHaveAttribute('aria-modal', 'true');
  for (const shiftKey of [false, true]) {
    const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(close);
  }
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(root.hidden).toBe(true);
  expect(document.activeElement).toBe(trigger);
  expect(document.querySelector('main')!.inert).not.toBe(true);
  expect(aside.inert).toBe(true);
  expect(document.body.style.overflow).toBe('auto');
  trigger.click();
  close.click();
  expect(root.hidden).toBe(true);
  expect(document.activeElement).toBe(trigger);
  trigger.click();
  (document.querySelector('.lb-backdrop') as HTMLElement).click();
  expect(root.hidden).toBe(true);
  expect(document.activeElement).toBe(trigger);
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});
