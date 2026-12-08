// Após o build: prepara a pasta dist/client para o GitHub Pages.
// - 404.html: o GitHub Pages mostra este arquivo para endereços que não
//   existem; usamos a "casca" do aplicativo para que o roteador trate o caminho.
// - .nojekyll: impede o GitHub de processar a pasta com Jekyll (que ignoraria
//   arquivos iniciados por "_", como _shell.html).
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';

const out = 'dist/client';
if (!existsSync(`${out}/_shell.html`)) {
  console.error('postbuild: _shell.html não encontrado em dist/client');
  process.exit(1);
}
copyFileSync(`${out}/_shell.html`, `${out}/404.html`);
writeFileSync(`${out}/.nojekyll`, '');
console.log('postbuild: 404.html e .nojekyll criados em dist/client');
