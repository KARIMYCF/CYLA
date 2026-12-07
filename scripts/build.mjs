import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.join(projectRoot, 'dist');

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });
await cp(path.join(projectRoot, 'index.html'), path.join(outputDir, 'index.html'));
await cp(path.join(projectRoot, 'assets'), path.join(outputDir, 'assets'), { recursive: true });
console.log('Build complete: static site is ready in dist/');
