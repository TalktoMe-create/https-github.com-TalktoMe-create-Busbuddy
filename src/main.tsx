import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Guard against third-party cross-origin script errors (e.g. Disqus iframe sandbox limitations)
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    // Intercept cross-origin script errors or third-party embed issues
    if (
      event.message === 'Script error.' ||
      !event.filename ||
      event.filename.includes('disqus') ||
      event.filename.includes('widget')
    ) {
      event.preventDefault();
      return true;
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason && typeof event.reason === 'string' && event.reason.includes('disqus')) {
      event.preventDefault();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

