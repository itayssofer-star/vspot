import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { I18nProvider } from './i18n/I18nProvider';
import { AppProvider } from './state/AppContext';
import { MeProvider } from './state/MeContext';
import { DateFlowProvider } from './state/DateFlowContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <AppProvider>
        <MeProvider>
          <DateFlowProvider>
            <App />
          </DateFlowProvider>
        </MeProvider>
      </AppProvider>
    </I18nProvider>
  </StrictMode>,
);

// Tell the inline launch splash (index.html) that the app has painted.
requestAnimationFrame(() => (window as Window & { __appReady?: () => void }).__appReady?.());
