import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const CONFIG = {
    dirs: [
        path.join(projectRoot, 'public'),
        path.join(projectRoot, 'src')
    ],
    extensions: ['.png', '.jpg', '.jpeg'],
    minSize: 500 * 1024, // 500KB - only optimize files larger than this
    maxDimension: 1920, // Max width/height
    quality: 80,
    webp: true // Convert to webp
};

async function optimizeImage(filePath) {
    const stats = fs.statSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const dir = path.dirname(filePath);
    const name = path.basename(filePath, ext);
    const webpPath = path.join(dir, `${name}.webp`);

    try {
        let pipeline = sharp(filePath);
        const metadata = await pipeline.metadata();

        // Always create a webp version for better performance if it doesn't exist or is older
        if (CONFIG.webp) {
            let generateWebp = true;
            if (fs.existsSync(webpPath)) {
                const webpStats = fs.statSync(webpPath);
                if (webpStats.mtime > stats.mtime) {
                    generateWebp = false;
                }
            }
            if (generateWebp) {
                await pipeline.clone().webp({ quality: CONFIG.quality }).toFile(webpPath);
                console.log(`  -> Created WebP: ${path.relative(projectRoot, webpPath)}`);
            }
        }

        // Only resize/compress the original if it's large enough
        if (stats.size >= CONFIG.minSize) {
            console.log(`[OPTIMIZING ORIGINAL] ${path.relative(projectRoot, filePath)} (${(stats.size / 1024 / 1024).toFixed(2)}MB)`);

            // Resize if too large
            if (metadata.width > CONFIG.maxDimension || metadata.height > CONFIG.maxDimension) {
                pipeline = pipeline.resize({
                    width: CONFIG.maxDimension,
                    height: CONFIG.maxDimension,
                    fit: 'inside',
                    withoutEnlargement: true
                });
            }

            const tempPath = filePath + '.tmp';
            if (ext === '.png') {
                await pipeline.png({ quality: CONFIG.quality, compressionLevel: 9 }).toFile(tempPath);
            } else {
                await pipeline.jpeg({ quality: CONFIG.quality }).toFile(tempPath);
            }

            const newStats = fs.statSync(tempPath);
            if (newStats.size < stats.size) {
                fs.renameSync(tempPath, filePath);
                console.log(`  -> Compressed Original: ${(newStats.size / 1024 / 1024).toFixed(2)}MB (Saved ${((1 - newStats.size / stats.size) * 100).toFixed(1)}%)`);
            } else {
                fs.unlinkSync(tempPath);
                console.log(`  -> Original already optimal`);
            }
        }
    } catch (err) {
        console.error(`[ERROR] Failed to process ${filePath}:`, err.message);
    }
}

async function walk(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stats = fs.statSync(fullPath);
        if (stats.isDirectory()) {
            if (file === 'node_modules' || file === 'dist' || file === '.astro') continue;
            await walk(fullPath);
        } else if (CONFIG.extensions.includes(path.extname(file).toLowerCase())) {
            await optimizeImage(fullPath);
        }
    }
}

async function run() {
    console.log('--- Starting Image Optimization ---');
    for (const dir of CONFIG.dirs) {
        if (fs.existsSync(dir)) {
            await walk(dir);
        }
    }
    console.log('--- Image Optimization Complete ---');
}

run();
