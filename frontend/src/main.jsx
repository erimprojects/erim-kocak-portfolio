import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router'; // hier import ik de router die ik heb gedownload
import App from './App.jsx';
import "./index.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <App />
    </BrowserRouter> {/* nu zit de BrowserRouter om de hele app zodat alle componenten gebruikt kan worden door de router.*/}
  </StrictMode>,
);
