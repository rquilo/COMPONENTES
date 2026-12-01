import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./estilos.css";
import App from "./App";

// Primero se carga Bootstrap y después nuestros estilos.
// HashRouter también permite navegar al empaquetar la web para Android.
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <App />
  </HashRouter>
);
