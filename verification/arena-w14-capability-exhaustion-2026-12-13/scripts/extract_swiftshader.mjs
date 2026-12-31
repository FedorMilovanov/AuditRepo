#!/usr/bin/env node
/* Extract the SwiftShader Vulkan ICD from a local @sparticuz/chromium tarball.

The npm package stores package/bin/swiftshader.tar.br. Node's zlib decodes the
Brotli stream without executing any package scripts; the resulting tar is then
unpacked by the system tar.
*/
import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const WORK = process.env.WORK || '/tmp/arena-w14-clean';
const TARBALL = process.env.TARBALL || path.join(WORK, 'tarballs/sparticuz-chromium-158.0.1.tgz');
const OUT_DIR = path.join(WORK, 'swiftshader');
mkdirSync(OUT_DIR, { recursive: true });
const brPath = path.join(OUT_DIR, 'swiftshader.tar.br');
const tarPath = path.join(OUT_DIR, 'swiftshader.tar');
const br = execFileSync('tar', ['-xOzf', TARBALL, 'package/bin/swiftshader.tar.br'], { maxBuffer: 64 * 1024 * 1024 });
writeFileSync(brPath, br);
const tar = zlib.brotliDecompressSync(br);
writeFileSync(tarPath, tar);
execFileSync('tar', ['-xf', tarPath, '-C', OUT_DIR]);
const files = ['libEGL.so', 'libGLESv2.so', 'libvk_swiftshader.so', 'libvulkan.so.1', 'vk_swiftshader_icd.json']
  .map((name) => ({ name, bytes: statSync(path.join(OUT_DIR, name)).size }));
console.log(JSON.stringify({ status: 'VERIFIED_SESSION_SPECIFIC', tarball: TARBALL, brBytes: br.length, tarBytes: tar.length, files }));
