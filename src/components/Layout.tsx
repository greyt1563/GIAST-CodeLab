import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BrandLogo, ORG_NAME } from './BrandLogo';

export function Layout() {
  const { pathname } = useLocation();
  const firstRender = useRef(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);
  const coursesRef = useRef<HTMLDivElement>(null);
  const inCourses = pathname.startsWith('/courses');
  const headerRef = useRef<HTMLElement>(null);
  // Close the mobile menu after navigating, and with Escape.
  useEffect(() => {
    setMenuOpen(false);
    setCoursesOpen(false);
  }, [pathname]);
  // Close the Courses list with Escape or a click outside it.
  useEffect(() => {
    if (!coursesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCoursesOpen(false);
        document.getElementById('courses-button')?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!coursesRef.current?.contains(e.target as Node)) setCoursesOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [coursesOpen]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        document.getElementById('menu-button')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);
  // Publish the header height so sticky bars (the lesson's "On this page") sit below it, not under it.
  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const set = () => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    window.scrollTo?.(0, 0);
    // Move focus to the main region after in-app navigation, for screen-reader and keyboard users.
    // Not on the first page load, so the skip link stays the first Tab stop.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className={`site-header${menuOpen ? ' menu-open' : ''}`} ref={headerRef}>
        <Link to="/" className="brand" aria-label="GIAST CodeLab home">
          <BrandLogo height={40} />
          <span className="brand-product">
            <strong>CodeLab</strong>
          </span>
        </Link>
        <button
          type="button"
          id="menu-button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span> Menu
        </button>
        <nav aria-label="Main" id="main-nav" className={menuOpen ? 'open' : ''}>
          <div className={`nav-group${coursesOpen ? ' open' : ''}`} ref={coursesRef}>
            <button
              type="button"
              id="courses-button"
              className={`nav-group-button${inCourses ? ' active' : ''}`}
              aria-expanded={coursesOpen}
              aria-controls="courses-menu"
              onClick={() => setCoursesOpen((o) => !o)}
            >
              Courses <span aria-hidden="true">▾</span>
            </button>
            <div className="nav-group-items" id="courses-menu">
              <NavLink to="/courses/logic-bloom">
                Logic Bloom <small>Age 7</small>
              </NavLink>
              <NavLink to="/courses/young-innovators">
                Young Innovators <small>Ages 8–9</small>
              </NavLink>
              <NavLink to="/courses/foundation">
                Foundation <small>Ages 10–12</small>
              </NavLink>
              <NavLink to="/courses/advanced">
                NextGen Coders Lab <small>Ages 13–14</small>
              </NavLink>
            </div>
          </div>
          <NavLink to="/scratch-lab">Scratch Lab</NavLink>
          <NavLink to="/python-lab">Python Lab</NavLink>
          <NavLink to="/web-lab">Web Lab</NavLink>
          <NavLink to="/my-work">My Work</NavLink>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <p className="footer-brand">
          <BrandLogo height={36} />
          <span>GIAST CodeLab · {ORG_NAME}</span>
        </p>
        <p>
          GIAST CodeLab: coding practice for the GIAST Logic Bloom, Young Innovators, Foundation Program and NextGen Coders Lab courses. No login, no tracking: your work stays in this browser.
        </p>
        <p>
          <Link to="/privacy">Privacy</Link> · <Link to="/source">Source code (AGPL-3.0)</Link> · <Link to="/about">About &amp; licences</Link>
        </p>
        <p className="small">
          The coding workspace uses the Scratch 3.0 editor from the Scratch Foundation (AGPL-3.0). GIAST CodeLab is not made, endorsed or supported by the Scratch Foundation or MIT.
        </p>
      </footer>
    </>
  );
}
