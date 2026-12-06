import type { ReactNode } from 'react';
import './HeaderNavMenu.scss';

export default function HeaderNavMenuDesktop({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="nav-container nav-desktop">
      <nav aria-label="Main site navigation">
        <ul className="nav-list">{children}</ul>
      </nav>
    </div>
  );
}
