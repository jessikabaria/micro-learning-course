import React from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { SoundProvider } from './hooks/useSound';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* Respect prefers-reduced-motion for all framer-motion animations */}
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <App />
      </SoundProvider>
    </MotionConfig>
  </React.StrictMode>,
);
