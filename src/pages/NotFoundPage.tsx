import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useTitle } from '../hooks/useTitle';

export function NotFoundPage() {
  useTitle('Page not found');
  return (
    <div className="page not-found">
      <BrandLogo height={64} />
      <h1>Page not found</h1>
      <p>We could not find that page. It may have moved, or the address may have a typo.</p>
      <p>
        <Link className="btn primary" to="/">
          Go to the home page
        </Link>
      </p>
    </div>
  );
}
