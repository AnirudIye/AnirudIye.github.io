import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base, so the build works at a domain root or in a GitHub Pages subfolder.
export default defineConfig({ base: './', input: ['index.html', 'personal/index.html'], plugins: [react()] });
