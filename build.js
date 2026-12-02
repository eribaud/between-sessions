// Wraps src/app.html (the same page published as the claude.ai artifact) into a full web page.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const app = readFileSync(new URL('./src/app.html', import.meta.url), 'utf8');
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="Small activities, your own mood evidence, and notes for therapy.">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}</style>
</head>
<body>
${app}
</body>
</html>
`;
mkdirSync(new URL('./public/', import.meta.url), { recursive: true });
writeFileSync(new URL('./public/index.html', import.meta.url), page);
console.log('Built public/index.html');
