import React from 'react';
import ReactDOM from 'react-dom/client';
import { Landing } from './Landing';
import { registerServiceWorker } from '../services/register-sw';
import '../styles/index.css';
import './landing.css';

registerServiceWorker('./sw.js');

const rootElement = document.getElementById('root');

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <Landing />
    </React.StrictMode>
  );
}
