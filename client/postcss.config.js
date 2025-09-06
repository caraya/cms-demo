// ========== File: postcss.config.js ==========
// This configuration file uses ES Module syntax.
// It works because your package.json has "type": "module".

import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

export default {
  plugins: [
    tailwindcss,
    autoprefixer,
  ],
};
