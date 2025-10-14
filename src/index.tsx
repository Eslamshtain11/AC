import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Find the root container and mount the React application.  This entry point is
// referenced from index.html and is required to exist at /src/index.tsx.
const container = document.getElementById("root");
if (!container) {
  throw new Error("Root container #root not found");
}
const root = createRoot(container);
root.render(<App />);