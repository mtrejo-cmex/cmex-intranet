import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import App from './App.jsx';
import AdminCarrusel from './components/admin/AdminCarrusel.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename="/portal-canon">
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/admin" element={<AdminCarrusel />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
