import js from "@eslint/js";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  { ignores: ["dist", "dist-server"] },
  js.configs.recommended,
  { files: ["vite.config.js"], languageOptions: { globals: { process: "readonly" } } },
  { files: ["public/sw.js"], languageOptions: { globals: { self: "readonly", caches: "readonly" } } },
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: 2022,
      globals: {
        __CLAUDE__: "readonly",
        AbortSignal: "readonly",
        TextDecoderStream: "readonly",
        document: "readonly",
        window: "readonly",
        navigator: "readonly",
        sessionStorage: "readonly",
        IntersectionObserver: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        fetch: "readonly",
        performance: "readonly",
        AbortController: "readonly",
        TextDecoder: "readonly",
        CustomEvent: "readonly",
        URL: "readonly",
        cancelAnimationFrame: "readonly",
        requestAnimationFrame: "readonly",
        ResizeObserver: "readonly",
        Response: "readonly",
        DOMException: "readonly",
        DecompressionStream: "readonly",
        createImageBitmap: "readonly",
        structuredClone: "readonly",
      },
      parserOptions: {
        ecmaVersion: "latest",
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    plugins: {
      react,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      "react/jsx-uses-react": "off",
      "react/jsx-uses-vars": "error",
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },
  {
    files: ["api/**/*.js"],
    languageOptions: {
      globals: {
        process: "readonly",
        Response: "readonly",
        ReadableStream: "readonly",
        TextEncoder: "readonly",
      },
    },
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: { console: "readonly" } },
  },
  {
    files: ["tools/**/*.js"],
    languageOptions: { globals: { hotel: "readonly", location: "readonly", URLSearchParams: "readonly" } },
  },
  {
    files: ["src/entry-server.jsx"],
    rules: { "react-refresh/only-export-components": "off" },
  },
];
