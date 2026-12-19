import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import './menu.css';
import { getThemePhaseForDate } from './theme/timeTheme';

// Set the initial theme before the first React render, including on direct
// links to informational pages that do not show the opening animation.
document.documentElement.dataset.theme = getThemePhaseForDate();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
