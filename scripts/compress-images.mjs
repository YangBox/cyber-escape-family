#!/usr/bin/env node
/**
 * 批量压缩 public/pic/ 下的 PNG 为 WebP
 *
 * 策略：
 *  - 最长边限制 1600px（游戏 UI 容器约 672px，1600 已够 2× retina）
 *  - 质量 82（WebP 标准高质量；视觉无损但比 PNG 小 ~20×）
 *  - 输出 .webp 到同目录，保留原 .png 作为对照（运行后可手动删除）
 *  - 原始 PNG 副本仍在项目根 pic/，可随时重建
 *
 * 用法：node scripts/compress-images.mjs [--quality=82] [--max=1600] [--delete-png]
 */
import sharp from 'sharp';
import { readdir, stat, unlink } from 'node:fs/promises';
import { join, parse } from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2)
    .filter(a => a.startsWith('--'))
    .map(a => {
      const [k, v] = a.replace(/^--/, '').split('=');
      return [k, v === undefined ? true : v];
    })
);

const QUALITY = Number(args.quality ?? 82);
const MAX_DIMENSION = Number(args.max ?? 1600);
const DELETE_PNG = Boolean(args['delete-png']);
const SRC_DIR = 'public/pic';

const fmt = (n) => (n / 1024).toFixed(1).padStart(7, ' ') + ' KB';
const pct = (n) => (n * 100).toFixed(1) + '%';

async function main() {
  console.log(`\n=== 图片批量压缩 (PNG → WebP) ===`);
  console.log(`目录: ${SRC_DIR}`);
  console.log(`质量: ${QUALITY} | 最长边: ${MAX_DIMENSION}px | 删除原 PNG: ${DELETE_PNG}\n`);

  const entries = await readdir(SRC_DIR);
  const pngs = entries.filter((f) => f.toLowerCase().endsWith('.png'));

  if (pngs.length === 0) {
    console.log('没有找到 PNG 文件。');
    return;
  }

  let totalIn = 0;
  let totalOut = 0;
  const results = [];

  for (const file of pngs) {
    const srcPath = join(SRC_DIR, file);
    const dstPath = join(SRC_DIR, parse(file).name + '.webp');

    const srcStat = await stat(srcPath);
    const srcSize = srcStat.size;

    const meta = await sharp(srcPath).metadata();

    let pipeline = sharp(srcPath);
    const longest = Math.max(meta.width || 0, meta.height || 0);
    if (longest > MAX_DIMENSION) {
      pipeline = pipeline.resize({
        width: meta.width >= meta.height ? MAX_DIMENSION : undefined,
        height: meta.height > meta.width ? MAX_DIMENSION : undefined,
        fit: 'inside',
        withoutEnlargement: true,
      });
    }

    await pipeline
      .webp({ quality: QUALITY, effort: 6 })
      .toFile(dstPath);

    const dstStat = await stat(dstPath);
    const dstSize = dstStat.size;

    totalIn += srcSize;
    totalOut += dstSize;

    results.push({
      file,
      origDim: `${meta.width}×${meta.height}`,
      srcSize,
      dstSize,
      ratio: dstSize / srcSize,
    });

    console.log(
      `  ${file.padEnd(28)} ${meta.width}×${meta.height}  ${fmt(srcSize)}  →  ${fmt(dstSize)}   (${pct(dstSize / srcSize)})`
    );

    if (DELETE_PNG) {
      await unlink(srcPath);
    }
  }

  console.log(`\n--- 汇总 ---`);
  console.log(`输入总大小:  ${fmt(totalIn)} (${(totalIn / 1024 / 1024).toFixed(1)} MB)`);
  console.log(`输出总大小:  ${fmt(totalOut)} (${(totalOut / 1024 / 1024).toFixed(1)} MB)`);
  console.log(`整体比率:    ${pct(totalOut / totalIn)} (省 ${pct(1 - totalOut / totalIn)})`);
  console.log(`压缩文件数:  ${pngs.length}`);
  if (!DELETE_PNG) {
    console.log(`\n⚠️  原 PNG 仍在 ${SRC_DIR}/。确认效果后可手动删除，或重跑加 --delete-png。`);
  }
}

main().catch((err) => {
  console.error('压缩失败:', err);
  process.exit(1);
});
