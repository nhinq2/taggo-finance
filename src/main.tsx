import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AppProvider } from './context/AppContext.tsx';
import { I18nProvider } from './context/i18nContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <I18nProvider>
        <App />
      </I18nProvider>
    </AppProvider>
  </StrictMode>
);