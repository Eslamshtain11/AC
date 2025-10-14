/// <reference types="vite/client" />

/*
 * This file provides minimal type definitions to satisfy TypeScript when
 * building the project.  In some environments the official type
 * definitions for Vite and Vitest may not be available.  By adding
 * stubs here we avoid compiler errors while still allowing the app to
 * run via Vite's transpilation in development mode.
 */

// Declare the vitest global to prevent 'cannot find module' errors.
declare module 'vitest' {
  export const describe: any;
  export const it: any;
  export const expect: any;
  export const beforeEach: any;
  export const afterEach: any;
}

// Provide a minimal definition for the JSX runtime used by React 17+
declare module 'react/jsx-runtime' {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}