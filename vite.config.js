import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Libraries go in their own files: they download in parallel and stay cached
// between deploys, so a content change only re-downloads the small app file.
const vendor = {
  react: ["react", "react-dom", "scheduler"],
};

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // Vercel knows while building if the assistant has a key. Without one, nobody waits for it.
  define: { __CLAUDE__: JSON.stringify(Boolean(process.env.ANTHROPIC_API_KEY)) },
  server: {
    port: 5173,
  },
  build: {
    copyPublicDir: !isSsrBuild,
    rollupOptions: {
      output: isSsrBuild ? {} : {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          for (const [name, pkgs] of Object.entries(vendor)) {
            if (pkgs.some((p) => id.includes(`/node_modules/${p}/`))) return name;
          }
          return undefined;
        },
      },
    },
  },
}));
