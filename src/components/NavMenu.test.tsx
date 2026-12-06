import { render, fireEvent, screen, within } from '@testing-library/react';
import { it, expect } from 'vitest';
import NavMenu from './NavMenu';
const defaultProps = {
  pages: [
    { title: 'story', path: '/a' },
    { title: 'story 23', path: '/' },
  ],
  elementId: 'test',
  currentPath: '/',
};

it('Does not render nav menu list on mount', () => {
  renderNavMenu();
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
});

it('Renders nav menu list on click of activator button', () => {
  renderNavMenu();
  const toggle = screen.getByRole('button', { name: 'Select subpage' });
  fireEvent.click(toggle);
  const menu = within(screen.getByRole('navigation', { name: 'Subpages' }));
  expect(menu.getByRole('link', { name: 'story' })).toHaveAttribute('href', '/a');
  expect(menu.getByRole('link', { name: 'story 23' })).toHaveAttribute('aria-current', 'page');
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
});

function renderNavMenu(props = defaultProps) {
  render(
    <NavMenu pages={props.pages} elementId={props.elementId} currentPath={props.currentPath} />,
  );
}
