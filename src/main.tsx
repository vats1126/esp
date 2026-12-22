import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/playfair-display/latin-900.css';
import '@fontsource/noto-serif-kannada/kannada-400.css';
import '@fontsource/noto-serif-kannada/kannada-700.css';
import './index.css';
import App from './App.tsx';
import { registerServiceWorker } from './utils/registerSw';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerServiceWorker();
