import './ui/tokens.css';
import '@fontsource/barlow-condensed/latin-800.css';
import { createRoot } from 'react-dom/client';
import { APP } from './config/app';

createRoot(document.getElementById('app')!).render(
  <main style={{ minHeight: '100dvh', display: 'grid', placeContent: 'center', textAlign: 'center', color: 'var(--papel)', font: '800 var(--t-manchete)/1 var(--fonte)' }}>
    {APP.nome}
    <small style={{ fontSize: 'var(--t-corpo)', color: 'var(--sol)', marginTop: 12 }}>O gramado está sendo cortado</small>
  </main>,
);
