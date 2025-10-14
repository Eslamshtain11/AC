import { describe, it, expect } from "vitest";
import React from "react";
import { createRoot } from "react-dom/client";
import App from "../src/App";

describe("App smoke test", () => {
  it("renders without crashing", () => {
    const div = document.createElement("div");
    document.body.appendChild(div);
    const root = createRoot(div);
    root.render(<App />);
    expect(div.childNodes.length).toBeGreaterThan(0);
  });
});