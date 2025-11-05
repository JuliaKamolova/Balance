import '@shared/polyfills';
import '@shared/validation/yupLocale';
import React from 'react';
import { createRoot } from 'react-dom/client';
import '@app/styles/index.css';
import App from '@app/App';
import ErrorBoundary from '@app/providers/ErrorBoundary';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element with id "root" not found');

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
