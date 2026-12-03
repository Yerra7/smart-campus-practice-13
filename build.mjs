import { cp, rm, mkdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');

const files = [
  ['index.html', 'index.html'],
  ['src/app.mjs', 'src/app.mjs'],
  ['src/availability.mjs', 'src/availability.mjs'],
  ['src/room.mjs', 'src/room.mjs'],
  ['src/validate.mjs', 'src/validate.mjs'],
];

await rm(dist, { recursive: true, force: true });
await mkdir(join(dist, 'src'), { recursive: true });

for (const [from, to] of files) {
  await access(join(root, from));
  await cp(join(root, from), join(dist, to));
}

console.log(`Build complete: ${files.length} files copied to dist/`);
