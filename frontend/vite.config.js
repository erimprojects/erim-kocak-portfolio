import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()], //nieuwe instellingen voor de ontwikkelingserver(npm run dev)
  server: {
    proxy: {// elke verzoek dat begint met /api.. ontvangen.
      "/api": {
        target: "http://localhost:5048", // stuurt vite door naar aspnet backend
        changeOrigin: true, // hier passen we de header aan zodat de backend denkt dat het verzoek direct bij hem binnen komt.
      },
    },
  },
});
