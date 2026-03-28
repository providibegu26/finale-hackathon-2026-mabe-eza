import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import { Dashboard } from "./pages/Dashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/users" element={<Dashboard />} />
        <Route path="/users/:id" element={<Dashboard />} />
        <Route path="/notifications" element={<Dashboard />} />
        <Route path="/transactions" element={<Dashboard />} />
        <Route path="/reviews" element={<Dashboard />} />
        <Route path="/reports" element={<Navigate to="/" replace />} />
        <Route path="/transactions/:id" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
