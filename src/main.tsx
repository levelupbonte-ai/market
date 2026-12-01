import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { NotFound } from './components/common/NotFound';

const rawPath = (() => {
  try {
    return decodeURIComponent(window.location.pathname);
  } catch {
    return window.location.pathname;
  }
})();
const path = (rawPath.replace(/\/+$/, '') || '/').toLowerCase();
const known = ['/', '/index.html', '/catalog', '/checkout', '/order-confirmation', '/login', '/register'].includes(path) || path.startsWith('/catalog/') || path.startsWith('/product/');

createRoot(document.getElementById('root')!).render(known ? <App /> : <NotFound name='Aurelia' source='aurelia.levelup-ecosystem.com' bg='#FAF9F6' fg='#1C1A17' accent='#1C1A17' accentText='#FAF9F6' />);
