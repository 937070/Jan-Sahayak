import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import AiHelpPage from "./pages/AiHelpPage";
import ServicesPage from "./pages/ServicesPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import ComplaintsPage from "./pages/ComplaintsPage";
import OfficesPage from "./pages/OfficesPage";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/ai-help" element={<AiHelpPage />} />
            <Route path="/ai" element={<Navigate to="/ai-help" replace />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/schemes" element={<Navigate to="/services" replace />} />
            <Route path="/services/:id" element={<ServiceDetailPage />} />
            <Route path="/complaints" element={<ComplaintsPage />} />
            <Route path="/offices" element={<OfficesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
