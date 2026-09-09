/**
 * Applies the saved theme before the first paint.
 *
 * This runs as a blocking inline script in <head>, so a visitor who chose dark
 * mode never sees a flash of the light theme while React hydrates.
 */
const script = `
(function () {
  try {
    var stored = localStorage.getItem('atrees-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var dark = stored === 'dark' || (!stored && prefersDark);
    var root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {
    /* private mode or storage blocked, so fall back to the light theme */
  }
})();
`;

export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
