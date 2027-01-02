import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {preferLocalVoices} from './lib/offlineSpeech';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/900.css';
import '@fontsource/lexend/400.css';
import '@fontsource/lexend/700.css';
import './index.css';

const root = createRoot(document.getElementById('root')!);
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Only one copy may run at a time, or two windows would overwrite each other's answers
// (for example when the browser reopens its old tab after a power cut).
function start(): Promise<never> {
  root.render(app);
  return new Promise<never>(() => {}); // holds the lock until this window closes
}

if (!navigator.locks) {
  root.render(app);
} else {
  navigator.locks.request('voicescript-window', {ifAvailable: true}, (lock) => {
    if (lock) return start();
    root.render(<p style={{padding: 32, fontSize: 22}}>VoiceScript is already open in another window. Use that one, or close it to continue here.</p>);
    navigator.locks.request('voicescript-window', start);
  });
}

preferLocalVoices();

// Caches the whole app so it opens with no network and no server, while checking for updates.
if ((import.meta as any).env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').then((reg) => reg.update()).catch(() => {});
}
