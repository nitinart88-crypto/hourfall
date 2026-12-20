// Background images reused by several screens through the CSS variables --moon and --lava.
for (const [key, file] of [['moon', 'assets/bg/moon.webp'], ['lava', 'assets/bg/lava.webp']])
  document.documentElement.style.setProperty('--' + key, `url("${new URL(file, location.href).href}")`)
