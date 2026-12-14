/**
 * Converte os PNG de /public para WebP leve (alvo: <= 200 KB cada) com `sharp`.
 *
 *   npm run images:optimize            → gera os .webp ao lado dos PNG (não apaga nada)
 *   npm run images:optimize -- --archive → depois de gerar, MOVE os PNG convertidos para
 *                                          ./_originals (fora de /public, não vai para o deploy)
 *
 * Os nomes de saída perdem acentos (ex.: Mitigação_Silvestre.png → Mitigacao_Silvestre.webp)
 * para evitar problemas de URL em servidores/deploys.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const PUBLIC_DIR = 'public';
const ARCHIVE_DIR = '_originals';
const MAX_BYTES = 200 * 1024;
const archive = process.argv.includes('--archive');

/** Largura máxima por pasta (o dobro do tamanho exibido, para telas retina). */
function maxWidthFor(file) {
  if (file.includes(`${path.sep}detalhes${path.sep}`) || file.includes(`${path.sep}Home${path.sep}`)) return 1200;
  if (path.basename(file).startsWith('perfil')) return 480;
  return 1200;
}

const stripAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

async function walk(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (/\.png$/i.test(entry.name)) out.push(full);
  }
  return out;
}

async function toWebp(file) {
  const target = path.join(path.dirname(file), stripAccents(path.basename(file, path.extname(file))) + '.webp');
  const width = maxWidthFor(file);

  let quality = 80;
  let buffer;
  do {
    buffer = await sharp(file)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toBuffer();
    quality -= 6;
  } while (buffer.length > MAX_BYTES && quality >= 40);

  await fs.writeFile(target, buffer);
  return { target, bytes: buffer.length };
}

const kb = (n) => `${Math.round(n / 1024)} KB`;

// O logo vira um favicon pequeno (o PNG de ~840 KB não deve ser baixado a cada visita).
async function makeFavicon() {
  const src = path.join(PUBLIC_DIR, 'logo.png');
  try {
    await fs.access(src);
  } catch {
    return;
  }
  const out = path.join(PUBLIC_DIR, 'favicon.png');
  await sharp(src).resize({ width: 256, withoutEnlargement: true }).png({ compressionLevel: 9 }).toFile(out);
  console.log(`favicon.png  ${kb((await fs.stat(out)).size)}`);
}

const files = (await walk(PUBLIC_DIR)).filter((f) => path.basename(f) !== 'logo.png' && path.basename(f) !== 'favicon.png');
let before = 0;
let after = 0;
let overBudget = 0;

for (const file of files) {
  const original = (await fs.stat(file)).size;
  const { target, bytes } = await toWebp(file);
  before += original;
  after += bytes;
  if (bytes > MAX_BYTES) overBudget += 1;
  console.log(`${path.relative(PUBLIC_DIR, target).padEnd(58)} ${kb(original).padStart(8)} → ${kb(bytes).padStart(7)}`);

  if (archive) {
    const dest = path.join(ARCHIVE_DIR, path.relative(PUBLIC_DIR, file));
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.rename(file, dest);
  }
}

await makeFavicon();
console.log(`\n${files.length} imagens: ${kb(before)} → ${kb(after)}${overBudget ? ` (${overBudget} acima de 200 KB)` : ''}`);
if (archive) console.log(`PNG originais movidos para ./${ARCHIVE_DIR}`);
