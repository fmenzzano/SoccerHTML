import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-800.css';
import './ui/tokens.css';
import './ui/estilo.css';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { Rede } from './ui/Rede';

// Zoom por pinça no iOS ignora o viewport.
document.addEventListener('gesturestart', (e) => e.preventDefault());

createRoot(document.getElementById('app')!).render(<Rede><App /></Rede>);
