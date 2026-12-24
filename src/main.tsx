import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-800.css';
import './ui/tokens.css';
import './ui/estilo.css';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';

// Zoom por pinça no iOS ignora o viewport.
document.addEventListener('gesturestart', (e) => e.preventDefault());

createRoot(document.getElementById('app')!).render(<App />);
