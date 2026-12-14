// Mirrors the in-page Play CDN config in index.html, for the app build (scripts/build-www.mjs).
module.exports = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./index.html', './js/**/*.js'],
};
