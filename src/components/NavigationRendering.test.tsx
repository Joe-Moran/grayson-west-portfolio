import { expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { fireEvent, render, screen, within } from '@testing-library/react';
import HeaderNavMenuMobile from './HeaderNavMenuMobile';
import SiteHeader from './SiteHeader';

const props = {
  navItems: [{ path: '/ux', title: 'UX' }, { path: '/visual', title: 'Visual' }],
  currentPath: '/ux',
  currentDiscipline: 'ux' as const,
  disciplineSubpages: {
    ux: [{ path: '/the-work/ux/example', title: 'Example case study' }],
    visual: [], photo: [], sound: [],
  },
};

it('includes navigation links and a mobile fallback in server-rendered HTML', () => {
  const html = renderToString(<SiteHeader {...props} />);
  const document = new DOMParser().parseFromString(html, 'text/html');
  expect(document.querySelector('.nav-desktop a[href="/ux"]')).not.toBeNull();
  expect(document.querySelector('.nav-mobile-fallback a[href="/visual"]')).not.toBeNull();
  expect(document.querySelector('.nav-container--mobile')?.getAttribute('data-enhanced')).toBe('false');
});

it('opens and closes the enhanced mobile menu, including case study links', () => {
  const { unmount } = render(<HeaderNavMenuMobile {...props} />);
  const button = screen.getByRole('button', { name: 'Open navigation menu' });
  fireEvent.click(button);
  const drawer = document.querySelector('.nav-drawer') as HTMLElement;
  const caseStudyLink = within(drawer).getByRole('link', { name: 'Example case study' });
  caseStudyLink.addEventListener('click', (event) => event.preventDefault(), { once: true });
  fireEvent.click(caseStudyLink);
  expect(document.querySelector('.nav-drawer')).toBeNull();
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(document.body.style.overflow).toBe('');
  unmount();
});

it('keeps four dropdown slots and highlights About without a dropdown', () => {
  const navItems = ['UX', 'Visual', 'Photo', 'Sound', 'About'].map((title) => ({
    title, path: `/${title.toLowerCase()}`,
  }));
  for (const section of ['ux', 'visual', 'photo', 'sound', 'about'] as const) {
    const html = renderToString(<SiteHeader {...props} navItems={navItems}
      currentPath={`/${section}`} currentDiscipline={section === 'about' ? undefined : section} />);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const desktop = doc.querySelector('.nav-desktop')!;
    expect(desktop.querySelectorAll('.nav-discipline-anchor')).toHaveLength(4);
    const active = desktop.querySelector('.nav-item--active-discipline')!;
    expect(active.querySelector('a')?.getAttribute('href')).toBe(`/${section}`);
    expect(active.querySelectorAll('button')).toHaveLength(section === 'about' ? 0 : 1);
  }
});

it('contains mobile-menu focus and restores it on Escape and backdrop dismissal', () => {
  const background = document.createElement('main');
  document.body.append(background);
  const { unmount } = render(<HeaderNavMenuMobile {...props} />);
  const toggle = screen.getByRole('button', { name: 'Open navigation menu' });
  fireEvent.click(toggle);
  const drawer = document.querySelector('.nav-drawer')!;
  const links = drawer.querySelectorAll('a');
  expect(document.activeElement).toBe(links[0]);
  expect(background.inert).toBe(true);
  fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
  expect(document.activeElement).toBe(toggle);
  fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
  expect(document.activeElement).toBe(links[links.length - 1]);
  fireEvent.keyDown(window, { key: 'Tab' });
  expect(document.activeElement).toBe(toggle);
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(document.querySelector('.nav-drawer')).toBeNull();
  expect(document.activeElement).toBe(toggle);
  expect(background.inert).not.toBe(true);
  fireEvent.click(toggle);
  fireEvent.click(document.querySelector('.nav-drawer-backdrop')!);
  expect(document.querySelector('.nav-drawer')).toBeNull();
  expect(document.activeElement).toBe(toggle);
  unmount();
  background.remove();
});
