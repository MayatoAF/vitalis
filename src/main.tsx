import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { initPwa } from './pwa/pwa';
import './styles/base.css';
import './styles/components.css';
import './styles/screens.css';
import './styles/responsive.css';

initPwa();

const container = document.getElementById('root');
if (!container) throw new Error('Elemento #root não encontrado');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
