import { expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import HeaderNavMenu from './HeaderNavMenu';

const examplePath = '/the-work/ux/example';
const props = {
  navItems: [{ path: '/ux', title: 'UX' }, { path: '/about', title: 'About' }],
  disciplineSubpages: {
    ux: [{ path: examplePath, title: 'Example case study' }],
    visual: [],
    photo: [],
    sound: [],
  },
};

it('marks About as the current page in the desktop navigation', () => {
  const { container } = render(<HeaderNavMenu {...props} currentPath="/about" />);

  const desktop = within(container.querySelector<HTMLElement>('.nav-desktop')!);
  expect(desktop.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
  expect(desktop.getByRole('link', { name: 'UX' })).not.toHaveAttribute('aria-current');
  expect(desktop.queryByRole('button', { name: 'Select a page' })).not.toBeInTheDocument();
});

it('opens the desktop discipline dropdown, marks the current case study, and closes on Escape', () => {
  render(<HeaderNavMenu {...props} currentPath={examplePath} currentDiscipline="ux" />);

  const toggle = screen.getByRole('button', { name: 'Select a page' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByRole('navigation', { name: 'Discipline pages' })).not.toBeInTheDocument();

  fireEvent.click(toggle);
  const dropdown = screen.getByRole('navigation', { name: 'Discipline pages' });
  const current = within(dropdown).getByRole('link', { name: 'Example case study' });
  expect(current).toHaveAttribute('href', examplePath);
  expect(current).toHaveAttribute('aria-current', 'page');
  expect(toggle).toHaveAttribute('aria-expanded', 'true');

  fireEvent.keyUp(current, { key: 'Escape' });
  expect(dropdown).not.toBeInTheDocument();
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

it('opens and closes the mobile drawer with the menu toggle', () => {
  render(<HeaderNavMenu {...props} currentPath="/about" />);

  const toggle = screen.getByRole('button', { name: 'Open navigation menu' });
  expect(screen.queryByRole('dialog', { name: 'Site navigation menu' })).not.toBeInTheDocument();

  fireEvent.click(toggle);
  const drawer = screen.getByRole('dialog', { name: 'Site navigation menu' });
  const drawerNavigation = drawer.querySelector<HTMLElement>('#mobile-navigation-drawer')!;
  expect(within(drawerNavigation).getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
  fireEvent.click(within(drawer).getByRole('button', { name: 'Close navigation menu' }));

  expect(drawerNavigation).not.toBeInTheDocument();
  expect(screen.queryByRole('dialog', { name: 'Site navigation menu' })).not.toBeInTheDocument();
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
