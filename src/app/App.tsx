import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes';

/** The router basename follows Vite's base path, so the app can run under a sub-path. */
export function App() {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '') || '/';
  return (
    <BrowserRouter basename={base}>
      <AppRoutes />
    </BrowserRouter>
  );
}
