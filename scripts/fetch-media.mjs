#!/usr/bin/env node
// Cross-platform download of exercise images (JPG) and animations (GIF) into ./media.
// Optional: the default PWA build loads media from jsDelivr CDN and caches it in the service
// worker, so you only need this script if you want self-hosted media files on disk.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imgOut = path.join(root, 'media', 'img');
const gifOut = path.join(root, 'media', 'gif');

fs.mkdirSync(imgOut, { recursive: true });
fs.mkdirSync(gifOut, { recursive: true });

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'opengym-media-'));
try {
  console.log('Cloning exercises-dataset (~140 MB, one time)...');
  execFileSync('git', ['clone', '--depth', '1', 'https://github.com/hasaneyldrm/exercises-dataset', tmp], {
    stdio: 'inherit'
  });
  let imgCount = 0;
  for (const f of fs.readdirSync(path.join(tmp, 'images'))) {
    if (!f.endsWith('.jpg')) continue;
    fs.copyFileSync(path.join(tmp, 'images', f), path.join(imgOut, f));
    imgCount++;
  }
  let gifCount = 0;
  for (const f of fs.readdirSync(path.join(tmp, 'videos'))) {
    if (!f.endsWith('.gif')) continue;
    fs.copyFileSync(path.join(tmp, 'videos', f), path.join(gifOut, f));
    gifCount++;
  }
  console.log(`Done: ${imgCount} images, ${gifCount} GIFs saved under ./media`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
