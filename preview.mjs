// Local preview of README.md in light and dark at GitHub's README width: http://localhost:4173
// Add ?static to see every card in its finished state.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);

async function page(still) {
  const readme = await readFile(new URL('README.md', root), 'utf8');
  const column = (mode) => {
    // Force one theme per column instead of following the system setting.
    const html = readme.replace(/<picture><source [^>]*><img src="([^"]+)-light\.svg"([^>]*)><\/picture>/g, `<img src="$1-${mode}.svg${still ? '?static' : ''}"$2>`);
    return `<section class="${mode}"><h2>${mode}</h2><article>${html}</article></section>`;
  };
  return `<!doctype html><meta charset="utf-8"><title>Profile README preview</title>
<style>
body{margin:0;display:flex;flex-wrap:wrap;justify-content:center;font:14px system-ui}
section{padding:16px;width:896px;box-sizing:border-box}
article{width:846px;margin:auto}
h2{text-align:center}p{margin:0 0 16px}img{max-width:100%;vertical-align:top}
.light{background:#fff;color:#1f2328}.dark{background:#0d1117;color:#e6edf3}
</style>${column('light')}${column('dark')}`;
}

createServer(async (req, res) => {
  const { pathname: path, searchParams } = new URL(req.url, 'http://x');
  const still = searchParams.has('static');
  try {
    if (path === '/') return res.writeHead(200, { 'content-type': 'text/html' }).end(await page(still));
    const match = path.match(/^\/profile\/cards\/([\w-]+\.svg)$/);
    if (!match) return res.writeHead(404).end();
    let svg = await readFile(new URL(`profile/cards/${match[1]}`, root), 'utf8');
    if (still) svg = svg.replace('</svg>', '<style>*{animation:none!important}</style></svg>');
    res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store' }).end(svg);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4173, '127.0.0.1', () => console.log('Preview: http://localhost:4173'));
