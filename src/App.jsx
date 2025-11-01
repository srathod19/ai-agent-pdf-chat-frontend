import React, { useState } from "react";
import Chat from "./components/Chat";

export default function App() {
  const backendUrl =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:10000";
  return (
    <div className="app-container">
      <h1>AI Research Assistant</h1>
      <Chat backendUrl={backendUrl} />
    </div>
  );
}
