// Pós-build: copia a página 404 pré-renderizada para /404.html,
// que hospedagens estáticas (Vercel) servem com status 404 para URLs inexistentes.
import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const browserDir = join('dist', 'claudia-zamberlan', 'browser');
const from = join(browserDir, '404', 'index.html');
const to = join(browserDir, '404.html');

if (!existsSync(from)) {
  console.error(`[postbuild] ${from} não encontrado — a rota /404 foi pré-renderizada?`);
  process.exit(1);
}
copyFileSync(from, to);
console.log(`[postbuild] ${to} criado.`);
