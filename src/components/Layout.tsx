import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BrandLogo, ORG_NAME } from './BrandLogo';

export function Layout() {
  const { pathname } = useLocation();
  const firstRender = useRef(true);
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
      <header className="site-header">
        <Link to="/" className="brand" aria-label="GIAST CodeLab home">
          <BrandLogo height={40} />
          <span className="brand-product">
            <strong>CodeLab</strong>
          </span>
        </Link>
        <nav aria-label="Main">
          <NavLink to="/courses/logic-bloom">Logic Bloom</NavLink>
          <NavLink to="/courses/young-innovators">Young Innovators</NavLink>
          <NavLink to="/courses/foundation">Foundation</NavLink>
          <NavLink to="/courses/advanced">Advanced</NavLink>
          <NavLink to="/python-lab">Python Lab</NavLink>
          <NavLink to="/web-lab">Web Lab</NavLink>
          <NavLink to="/my-work">My work</NavLink>
          <NavLink to="/about">About</NavLink>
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
          GIAST CodeLab: coding practice for the GIAST Logic Bloom, Young Innovators and Foundation Program courses. No login, no tracking: your work stays in this browser.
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
