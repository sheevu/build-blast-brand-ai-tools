import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import CanonicalMetadata from './components/CanonicalMetadata.jsx';
import './index.css'; // Imports Tailwind base, fonts, and component styles

// Standard React entry point
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <CanonicalMetadata />
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
