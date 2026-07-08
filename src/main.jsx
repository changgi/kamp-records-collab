import React from "react";
import ReactDOM from "react-dom/client";
import "./lib/storage.js";
import "./index.css";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import KAMP3 from "./App.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <KAMP3 />
  </ErrorBoundary>
);
