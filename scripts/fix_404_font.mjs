import fs from 'node:fs';

// The site has multiple root layouts. Preserve Next.js's default 404 layout
// and only load and apply Jost to the exported static page.
for (const file of ['out/404.html', 'out/404/index.html']) {
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  if (html.includes('data-yesyes-404-font')) continue;
  const assets =
    '<link data-yesyes-404-font rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&amp;display=swap">' +
    '<style>html,body,body *{font-family:"Jost",system-ui,-apple-system,sans-serif !important}</style>';
  if (!html.includes('</head>')) throw new Error('No head found in ' + file);
  fs.writeFileSync(file, html.replace('</head>', assets + '</head>'));
}
