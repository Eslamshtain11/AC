import { describe, it, expect, beforeEach } from "vitest";

// We will import index.tsx indirectly by simulating the root element
beforeEach(() => {
  document.body.innerHTML = '<div id="root"></div>';
});

it("mounts App without syntax errors", async () => {
  // Dynamic import ensures Vite/TS handles TSX; will throw if syntax is invalid
  await import("../src/index.tsx");
  const root = document.getElementById("root");
  expect(root).toBeInTheDocument();
  // After React render, root should have children
  expect(root!.childNodes.length).toBeGreaterThan(0);
});