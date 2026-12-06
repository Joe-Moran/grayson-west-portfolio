import type { WebPage } from '../types/Page.mts';
import { useEffect, useMemo, useRef, useState } from 'react';
import './HeaderNavMenuMobile.scss';

type DisciplineKey = 'ux' | 'visual' | 'photo' | 'sound';
type DisciplineSubpages = Record<DisciplineKey, WebPage[]>;

type Props = {
  navItems: WebPage[];
  currentPath: string;
  currentDiscipline?: DisciplineKey;
  disciplineSubpages: DisciplineSubpages;
};

export default function HeaderNavMenuMobile({
  navItems,
  currentPath,
  currentDiscipline,
  disciplineSubpages,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnhanced, setIsEnhanced] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => setIsEnhanced(true), []);

  const subpagesForCurrent = useMemo(() => {
    if (!currentDiscipline) return [];
    return disciplineSubpages[currentDiscipline] || [];
  }, [currentDiscipline, disciplineSubpages]);

  const isCurrentPath = (path: string) =>
    currentPath === path || currentPath.startsWith(path + '/');
  const pagePath = currentPath.replace(/\/$/, '');

  const closeMenu = () => setIsOpen(false);

  // ✅ Prevent scrolling the page behind the menu (and avoid scrollbar reflow on desktop widths)
  useEffect(() => {
    if (!isOpen) return;

    const body = document.body;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const background = new Map<HTMLElement, boolean>();
    let branch: HTMLElement | null = containerRef.current;
    while (branch?.parentElement) {
      for (const sibling of branch.parentElement.children) {
        if (sibling !== branch && sibling instanceof HTMLElement) {
          background.set(sibling, sibling.inert);
          sibling.inert = true;
        }
      }
      branch = branch.parentElement;
      if (branch === body) break;
    }

    drawerRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
      }
      if (event.key === 'Tab') {
        const controls = [buttonRef.current, ...Array.from(
          drawerRef.current?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? []
        )].filter((element): element is HTMLButtonElement | HTMLAnchorElement => !!element);
        const index = controls.indexOf(document.activeElement as HTMLAnchorElement);
        const next = event.shiftKey
          ? (index <= 0 ? controls.length - 1 : index - 1)
          : (index + 1) % controls.length;
        event.preventDefault();
        controls[next]?.focus();
      }
    };
    const onResize = () => { if (window.innerWidth >= 769) setIsOpen(false); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      background.forEach((wasInert, element) => { element.inert = wasInert; });
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
      buttonRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="nav-container nav-container--mobile" data-enhanced={isEnhanced}
      role={isOpen ? 'dialog' : undefined} aria-modal={isOpen ? true : undefined}
      aria-label={isOpen ? 'Site navigation menu' : undefined}>
      <nav className="nav-mobile-fallback" aria-label="Main site navigation">
        {navItems.map((item) => (
          <a key={item.path} href={item.path} aria-current={isCurrentPath(item.path) ? 'page' : undefined}>
            {item.title}
          </a>
        ))}
      </nav>
      <div className="nav-drawer-button-slot">
        <button
          ref={buttonRef}
          type="button"
          className={`nav-drawer-button ${isOpen ? 'is-open' : ''}`}
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation-drawer"
        >
          <span className="hamburger" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>

      {isOpen && (
        <>
          <button
            type="button"
            className="nav-drawer-backdrop"
            aria-hidden="true"
            tabIndex={-1}
            onClick={closeMenu}
          />

          <nav ref={drawerRef} id="mobile-navigation-drawer" className="nav-drawer" aria-label="Main site navigation">
            <div className="nav-drawer-header">
              <a href="/" className="logo nav-drawer-logo" onClick={closeMenu}>
                GGW
              </a>
            </div>

            <ul className="nav-drawer-list">
              {navItems.map((item) => {
                const disciplineForPath =
                  item.path === '/ux'
                    ? 'ux'
                    : item.path === '/visual'
                    ? 'visual'
                    : item.path === '/photo'
                    ? 'photo'
                    : item.path === '/sound'
                    ? 'sound'
                    : undefined;

                const isDisciplineItem =
                  disciplineForPath !== undefined && disciplineForPath === currentDiscipline;

                const showSubpages = !!currentDiscipline && isDisciplineItem;

                return (
                  <li className="nav-drawer-item" key={item.path}>
                    <a
                      href={item.path}
                      aria-current={pagePath === item.path ? 'page' : undefined}
                      className={`nav-drawer-link ${isCurrentPath(item.path) ? 'is-current' : ''}`}
                      onClick={closeMenu}
                    >
                      {item.title}
                    </a>

                    {/* ✅ Subpages behavior remains exactly as-is (frozen) */}
                    {showSubpages && subpagesForCurrent.length > 0 && (
                      <ul className="nav-drawer-sublist" aria-label={`${item.title} pages`}>
                        {subpagesForCurrent.map((p) => (
                          <li key={p.path}>
                            <a
                              href={p.path}
                              aria-current={pagePath === p.path ? 'page' : undefined}
                              className={`nav-drawer-sublink ${
                                isCurrentPath(p.path) ? 'is-current' : ''
                              }`}
                              onClick={closeMenu}
                            >
                              {p.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      )}
    </div>
  );
}
