import type { APIRoute } from 'astro';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import fetch from 'node-fetch';

export const prerender = false;

// API Key Configuration with specific voice and model settings
interface ApiKeyConfig {
    key: string;
    voiceId: string;
    modelId: string;
    label?: string; // Optional label for logging
}

const ELEVENLABS_API_KEY_CONFIGS: ApiKeyConfig[] = [
    {
        key: "sk_62e238d68d0de76c71f7c252d3957cdea2a877ed5cd065db",
        voiceId: "Q1khAM9K4Mi6p5TK0ueC",
        modelId: "eleven_flash_v2_5",
        label: "Key 1 - Flash"
    },
    {
        key: "sk_dd10a835e306bf6fd29333018b5ab1bb829ab1a72d444a36",
        voiceId: "Q1khAM9K4Mi6p5TK0ueC",
        modelId: "eleven_flash_v2_5",
        label: "Key 2 - Flash"
    },
    {
        key: "sk_e0311e466e1158f7dc8ec3ca0c431edcb4871d5a00802cb4",
        voiceId: "GRHbHyXbUO8nF4YexVTa",
        modelId: "eleven_multilingual_v2",
        label: "Key 3 - Multilingual"
    },
];

// Default fallback values (used when no key configs are available or for custom requests)
const DEFAULT_VOICE_ID = 'Q1khAM9K4Mi6p5TK0ueC';
const DEFAULT_MODEL_ID = 'eleven_flash_v2_5';

const CACHE_DIR = path.resolve('./public/cache/tts');
const MAX_CACHE_SIZE_MB = 30000;
const MAX_FILE_AGE_HOURS = 30 * 24;
const LOCK_TIMEOUT_MS = 30000; // 30 seconds
const WAIT_TIMEOUT_MS = 10000; // 10 seconds
const MAX_TEXT_LENGTH = 5000; // Prevent abuse

// API Key rotation tracking
const apiKeyStatus = new Map<string, { failures: number; lastFailure: number }>();
const API_KEY_COOLDOWN_MS = 60000; // 1 minute cooldown after failure
const MAX_FAILURES_BEFORE_COOLDOWN = 2;

// Rate limiting (in-memory, per-session/IP tracking)
const requestCounts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 20;

// Ensure cache directory exists
if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
}

// Generate cache key from text
function generateCacheKey(text: string, voiceId: string, modelId: string): string {
    const normalized = text.trim().toLowerCase();
    const hash = crypto.createHash('md5').update(`${voiceId}:${modelId}:${normalized}`).digest('hex');
    return `${hash}.mp3`;
}

// Get lock file path
function getLockFilePath(filePath: string): string {
    return `${filePath}.lock`;
}

// Get json file path
function getJsonFilePath(filePath: string): string {
    return `${filePath}.json`;
}

// Check if process is alive
function isProcessAlive(pid: number): boolean {
    try {
        process.kill(pid, 0);
        return true;
    } catch {
        return false;
    }
}

// Check and clean stale lock
function cleanStaleLock(lockFilePath: string): boolean {
    try {
        if (!fs.existsSync(lockFilePath)) return false;

        const lockStats = fs.statSync(lockFilePath);
        const lockAge = Date.now() - lockStats.mtimeMs;

        if (lockAge > LOCK_TIMEOUT_MS) {
            const pidStr = fs.readFileSync(lockFilePath, 'utf8').trim();
            const pid = parseInt(pidStr);

            if (isNaN(pid) || !isProcessAlive(pid)) {
                console.log(`[TTS Cache] Removing stale lock (age: ${lockAge}ms, pid: ${pid})`);
                fs.unlinkSync(lockFilePath);
                return true;
            }
        }
        return false;
    } catch (err) {
        console.error('[TTS Cache] Error checking stale lock:', err);
        return false;
    }
}

// Wait for file to exist
async function waitForFile(filePath: string, lockFilePath: string, timeoutMs = WAIT_TIMEOUT_MS): Promise<boolean> {
    const start = Date.now();
    const checkInterval = 200;

    while (Date.now() - start < timeoutMs) {
        if (fs.existsSync(filePath)) {
            // Verify file is complete (not 0 bytes)
            const stats = fs.statSync(filePath);
            if (stats.size > 0) return true;
        }

        // Check if lock was released without file (error case)
        if (!fs.existsSync(lockFilePath)) {
            console.log('[TTS Cache] Lock released without file creation');
            return false;
        }

        await new Promise(res => setTimeout(res, checkInterval));
    }

    return false;
}

// Acquire lock with stale lock detection
function tryAcquireLock(lockFilePath: string): boolean {
    try {
        // Clean stale lock first
        cleanStaleLock(lockFilePath);

        // Try atomic lock acquisition
        fs.writeFileSync(lockFilePath, process.pid.toString(), { flag: 'wx' });
        return true;
    } catch (err) {
        return false;
    }
}

// Release lock safely
function releaseLock(lockFilePath: string): void {
    try {
        if (fs.existsSync(lockFilePath)) {
            fs.unlinkSync(lockFilePath);
        }
    } catch (err) {
        console.error('[TTS Cache] Error releasing lock:', err);
    }
}

// Get available API key configs (not in cooldown)
function getAvailableApiKeyConfigs(): ApiKeyConfig[] {
    const now = Date.now();
    return ELEVENLABS_API_KEY_CONFIGS.filter(config => {
        const status = apiKeyStatus.get(config.key);
        if (!status) return true;

        // If key has too many failures and is in cooldown
        if (status.failures >= MAX_FAILURES_BEFORE_COOLDOWN) {
            const timeSinceFailure = now - status.lastFailure;
            if (timeSinceFailure < API_KEY_COOLDOWN_MS) {
                return false; // Still in cooldown
            }
            // Reset after cooldown
            apiKeyStatus.delete(config.key);
        }
        return true;
    });
}

// Mark API key as failed
function markApiKeyFailure(apiKey: string): void {
    const status = apiKeyStatus.get(apiKey) || { failures: 0, lastFailure: 0 };
    status.failures++;
    status.lastFailure = Date.now();
    apiKeyStatus.set(apiKey, status);

    console.log(`[TTS API] Key failure recorded (${status.failures} failures)`);
}

// Mark API key as successful (reset failures)
function markApiKeySuccess(apiKey: string): void {
    apiKeyStatus.delete(apiKey);
}

// Try to generate TTS with failover
async function generateTTSWithFailover(
    text: string,
    requestedVoiceId?: string,
    requestedModelId?: string,
    providedApiKey?: string
): Promise<{ audioBuffer: Buffer; alignment: any; apiKey: string; usedVoiceId: string; usedModelId: string }> {
    // If custom API key is provided, use it with requested or default voice/model
    if (providedApiKey) {
        const voiceId = requestedVoiceId || DEFAULT_VOICE_ID;
        const modelId = requestedModelId || DEFAULT_MODEL_ID;

        console.log(`[TTS API] Using provided API key with voice: ${voiceId}, model: ${modelId}`);

        try {
            const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
                method: 'POST',
                headers: {
                    'xi-api-key': providedApiKey,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    model_id: modelId,
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const audioBuffer = Buffer.from(data.audio_base64, 'base64');

            console.log(`[TTS API] Success with provided key`);
            return { audioBuffer, alignment: data.alignment, apiKey: providedApiKey, usedVoiceId: voiceId, usedModelId: modelId };

        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Unknown error';
            console.error(`[TTS API] Provided key failed:`, errorMsg);
            throw error;
        }
    }

    // Use configured keys with their specific voice/model settings
    const availableConfigs = getAvailableApiKeyConfigs();

    if (availableConfigs.length === 0) {
        throw new Error('All API keys are currently in cooldown due to failures. Please try again later.');
    }

    let lastError: Error | null = null;

    for (let i = 0; i < availableConfigs.length; i++) {
        const config = availableConfigs[i];
        const keyLabel = config.label || `Key #${i + 1}`;

        // Use requested voice/model if provided, otherwise use config's defaults
        const voiceId = requestedVoiceId || config.voiceId;
        const modelId = requestedModelId || config.modelId;

        try {
            console.log(`[TTS API] Attempting with ${keyLabel} (voice: ${voiceId}, model: ${modelId})...`);

            const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
                method: 'POST',
                headers: {
                    'xi-api-key': config.key,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    model_id: modelId,
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const audioBuffer = Buffer.from(data.audio_base64, 'base64');

            // Success!
            markApiKeySuccess(config.key);
            console.log(`[TTS API] Success with ${keyLabel}`);

            return {
                audioBuffer,
                alignment: data.alignment,
                apiKey: config.key,
                usedVoiceId: config.voiceId,
                usedModelId: config.modelId
            };

        } catch (error) {
            lastError = error instanceof Error ? error : new Error('Unknown error');
            console.error(`[TTS API] ${keyLabel} failed:`, lastError.message);

            markApiKeyFailure(config.key);

            // Check if it's a quota/auth error (continue to next key)
            const errorMsg = lastError.message.toLowerCase();
            if (errorMsg.includes('quota') ||
                errorMsg.includes('insufficient') ||
                errorMsg.includes('unauthorized') ||
                errorMsg.includes('invalid') ||
                errorMsg.includes('authentication')) {

                console.log(`[TTS API] ${keyLabel} has auth/quota issue, trying next...`);
                continue; // Try next key
            }

            // For other errors, don't continue failover
            throw lastError;
        }
    }

    // All keys failed
    throw new Error(`All API keys failed. Last error: ${lastError?.message || 'Unknown'}`);
}

// Cache cleanup
function cacheCleanup(): void {
    try {
        const now = Date.now();
        const files = fs.readdirSync(CACHE_DIR);
        let totalSize = 0;

        // Get all files (mp3, json and lock files)
        const fileStats = files
            .map(file => {
                const filePath = path.join(CACHE_DIR, file);
                try {
                    const stats = fs.statSync(filePath);
                    return {
                        file,
                        filePath,
                        size: stats.size,
                        mtime: stats.mtimeMs,
                        isLock: file.endsWith('.lock'),
                        isMp3: file.endsWith('.mp3'),
                        isJson: file.endsWith('.json')
                    };
                } catch {
                    return null;
                }
            })
            .filter(Boolean);

        // Calculate total size (mp3 and json files)
        const dataFiles = fileStats.filter((stat: any) => stat.isMp3 || stat.isJson);
        totalSize = dataFiles.reduce((sum: number, stat: any) => sum + stat.size, 0);

        // Delete old files
        const maxAge = MAX_FILE_AGE_HOURS * 60 * 60 * 1000;
        fileStats.forEach((stat: any) => {
            if (!stat) return;

            const age = now - stat.mtime;

            // Clean stale lock files (older than LOCK_TIMEOUT_MS)
            if (stat.isLock && age > LOCK_TIMEOUT_MS) {
                cleanStaleLock(stat.filePath);
                return;
            }

            // Delete old mp3 files (skip if locked)
            if (stat.isMp3 && age > maxAge) {
                const lockPath = getLockFilePath(stat.filePath);
                if (!fs.existsSync(lockPath)) {
                    try {
                        fs.unlinkSync(stat.filePath);
                        console.log(`[TTS Cache] Deleted old file: ${stat.file}`);
                        // Delete corresponding json if exists
                        const jsonPath = getJsonFilePath(stat.filePath);
                        if (fs.existsSync(jsonPath)) {
                            fs.unlinkSync(jsonPath);
                            console.log(`[TTS Cache] Deleted old json: ${path.basename(jsonPath)}`);
                        }
                    } catch (err) {
                        console.error(`[TTS Cache] Error deleting ${stat.file}:`, err);
                    }
                }
            }

            // Delete orphaned json files (if mp3 doesn't exist)
            if (stat.isJson) {
                const mp3Path = stat.filePath.replace('.json', '');
                if (!fs.existsSync(mp3Path)) {
                    try {
                        fs.unlinkSync(stat.filePath);
                        console.log(`[TTS Cache] Deleted orphaned json: ${stat.file}`);
                    } catch (err) {
                        console.error(`[TTS Cache] Error deleting ${stat.file}:`, err);
                    }
                }
            }
        });

        // Delete oldest files if cache too large
        const maxSizeBytes = MAX_CACHE_SIZE_MB * 1024 * 1024;
        if (totalSize > maxSizeBytes) {
            const sortedMp3 = fileStats.filter((stat: any) => stat.isMp3).sort((a: any, b: any) => a.mtime - b.mtime);
            let currentSize = totalSize;
            const targetSize = maxSizeBytes * 0.8;

            for (const stat of sortedMp3) {
                if (currentSize <= targetSize) break;

                const lockPath = getLockFilePath(stat.filePath);
                if (!fs.existsSync(lockPath)) {
                    try {
                        fs.unlinkSync(stat.filePath);
                        currentSize -= stat.size;
                        console.log(`[TTS Cache] Deleted for space: ${stat.file}`);
                        // Delete json
                        const jsonPath = getJsonFilePath(stat.filePath);
                        if (fs.existsSync(jsonPath)) {
                            const jsonStats = fs.statSync(jsonPath);
                            fs.unlinkSync(jsonPath);
                            currentSize -= jsonStats.size;
                            console.log(`[TTS Cache] Deleted json for space: ${path.basename(jsonPath)}`);
                        }
                    } catch (err) {
                        console.error(`[TTS Cache] Error deleting ${stat.file}:`, err);
                    }
                }
            }
        }

        console.log(`[TTS Cache] Cleanup complete. Total size: ${(totalSize / 1024 / 1024).toFixed(2)}MB`);
    } catch (error) {
        console.error('[TTS Cache] Error in cleanup:', error);
    }
}

// Rate limiting check
function checkRateLimit(identifier: string): { allowed: boolean; resetIn?: number } {
    const now = Date.now();
    const record = requestCounts.get(identifier);

    if (!record || now > record.resetTime) {
        requestCounts.set(identifier, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
        return { allowed: true };
    }

    if (record.count >= MAX_REQUESTS_PER_WINDOW) {
        return { allowed: false, resetIn: Math.ceil((record.resetTime - now) / 1000) };
    }

    record.count++;
    return { allowed: true };
}

// Cleanup old rate limit entries
function cleanupRateLimits(): void {
    const now = Date.now();
    for (const [key, record] of requestCounts.entries()) {
        if (now > record.resetTime + 60000) {
            requestCounts.delete(key);
        }
    }
}

// Run periodic cleanup
setInterval(cacheCleanup, 10 * 60 * 1000); // Every 10 minutes
setInterval(cleanupRateLimits, 5 * 60 * 1000); // Every 5 minutes

export const POST: APIRoute = async ({ request, clientAddress }) => {
    try {
        // Rate limiting
        const identifier = clientAddress || 'unknown';
        const rateCheck = checkRateLimit(identifier);

        if (!rateCheck.allowed) {
            return new Response(JSON.stringify({
                error: 'Rate limit exceeded',
                message: `Too many requests. Try again in ${rateCheck.resetIn} seconds.`
            }), {
                status: 429,
                headers: {
                    'Content-Type': 'application/json',
                    'Retry-After': rateCheck.resetIn!.toString()
                }
            });
        }

        const body = await request.json();
        const { text, voiceId, modelId, apiKey: providedApiKey } = body;

        // Validation
        if (!text || typeof text !== 'string') {
            return new Response(JSON.stringify({ error: 'Valid text is required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (text.length > MAX_TEXT_LENGTH) {
            return new Response(JSON.stringify({
                error: 'Text too long',
                message: `Maximum length is ${MAX_TEXT_LENGTH} characters`
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Check if we have any API keys available
        if (!providedApiKey && ELEVENLABS_API_KEY_CONFIGS.length === 0) {
            return new Response(JSON.stringify({
                error: 'No API keys configured',
                message: 'Please provide an API key or configure default keys'
            }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        console.log(`[TTS] Request from ${identifier}: ${text.substring(0, 50)}...`);
        console.log(`[TTS] Requested voiceId: ${voiceId || 'default'}, modelId: ${modelId || 'default'}`);

        // For caching: use requested voice/model if provided, otherwise use first available config's settings
        const firstAvailableConfig = ELEVENLABS_API_KEY_CONFIGS[0];
        const cacheVoiceId = voiceId || (providedApiKey ? DEFAULT_VOICE_ID : firstAvailableConfig.voiceId);
        const cacheModelId = modelId || (providedApiKey ? DEFAULT_MODEL_ID : firstAvailableConfig.modelId);

        console.log(`[TTS] Cache key using voiceId: ${cacheVoiceId}, modelId: ${cacheModelId}`);

        // Generate cache paths
        const filename = generateCacheKey(text, cacheVoiceId, cacheModelId);
        const filePath = path.join(CACHE_DIR, filename);
        const lockFilePath = getLockFilePath(filePath);
        const jsonPath = getJsonFilePath(filePath);

        // Quick cache check
        if (fs.existsSync(filePath)) {
            const stats = fs.statSync(filePath);
            if (stats.size > 0) {
                let alignment = null;
                if (fs.existsSync(jsonPath)) {
                    try {
                        const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
                        alignment = jsonData.alignment;
                    } catch (err) {
                        console.error('[TTS Cache] Error reading json:', err);
                    }
                }
                console.log(`[TTS] Cache hit: ${filename}`);
                return new Response(JSON.stringify({
                    audioUrl: `/cache/tts/${filename}`,
                    alignment,
                    cached: true
                }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }

        // Try to acquire lock
        const lockAcquired = tryAcquireLock(lockFilePath);

        if (!lockAcquired) {
            // Another process is generating - wait for it
            console.log(`[TTS] Waiting for concurrent generation: ${filename}`);
            const fileReady = await waitForFile(filePath, lockFilePath);

            if (fileReady) {
                let alignment = null;
                if (fs.existsSync(jsonPath)) {
                    try {
                        const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
                        alignment = jsonData.alignment;
                    } catch (err) {
                        console.error('[TTS Cache] Error reading json:', err);
                    }
                }
                console.log(`[TTS] File ready after wait: ${filename}`);
                return new Response(JSON.stringify({
                    audioUrl: `/cache/tts/${filename}`,
                    alignment,
                    cached: true,
                    waited: true
                }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            }

            // Timeout or error occurred
            return new Response(JSON.stringify({
                error: 'TTS generation in progress',
                message: 'Audio is being generated. Please retry in a few seconds.'
            }), {
                status: 503,
                headers: {
                    'Content-Type': 'application/json',
                    'Retry-After': '5'
                }
            });
        }

        // Double-check cache after acquiring lock (race condition safety)
        if (fs.existsSync(filePath)) {
            const stats = fs.statSync(filePath);
            if (stats.size > 0) {
                let alignment = null;
                if (fs.existsSync(jsonPath)) {
                    try {
                        const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
                        alignment = jsonData.alignment;
                    } catch (err) {
                        console.error('[TTS Cache] Error reading json:', err);
                    }
                }
                releaseLock(lockFilePath);
                console.log(`[TTS] Cache hit after lock: ${filename}`);
                return new Response(JSON.stringify({
                    audioUrl: `/cache/tts/${filename}`,
                    alignment,
                    cached: true
                }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }

        // Generate TTS audio with failover
        const tempFilePath = `${filePath}.tmp`;
        const tempJsonPath = `${jsonPath}.tmp`;

        try {
            console.log(`[TTS] Generating audio: ${filename}`);

            // Try with failover - pass requested voice/model if provided
            const { audioBuffer, alignment, usedVoiceId, usedModelId } = await generateTTSWithFailover(
                text,
                voiceId,
                modelId,
                providedApiKey
            );

            // Write to temp file
            fs.writeFileSync(tempFilePath, audioBuffer);

            // Verify temp file
            const tempStats = fs.statSync(tempFilePath);
            if (tempStats.size === 0) {
                throw new Error('Generated audio file is empty');
            }

            // Write alignment to temp json
            if (alignment) {
                fs.writeFileSync(tempJsonPath, JSON.stringify({ alignment }));
            }

            // Atomically move to final location
            fs.renameSync(tempFilePath, filePath);
            if (alignment) {
                fs.renameSync(tempJsonPath, jsonPath);
            }

            const fileSizeKB = (tempStats.size / 1024).toFixed(2);
            console.log(`[TTS] Generated: ${filename} (${fileSizeKB}KB)`);

            // Release lock
            releaseLock(lockFilePath);

            return new Response(JSON.stringify({
                audioUrl: `/cache/tts/${filename}`,
                alignment,
                cached: false,
                fileSize: `${fileSizeKB}KB`,
                voiceId: usedVoiceId,
                modelId: usedModelId
            }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });

        } catch (error) {
            // Cleanup on error
            try {
                if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
                if (fs.existsSync(tempJsonPath)) fs.unlinkSync(tempJsonPath);
            } catch { }

            releaseLock(lockFilePath);
            throw error;
        }

    } catch (error) {
        console.error('[TTS] Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';

        return new Response(JSON.stringify({
            error: 'Failed to process text-to-speech',
            details: errorMessage
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const GET: APIRoute = async () => {
    // Status endpoint
    const availableConfigs = getAvailableApiKeyConfigs();
    const totalKeys = ELEVENLABS_API_KEY_CONFIGS.length;

    return new Response(JSON.stringify({
        status: 'operational',
        apiKeys: {
            total: totalKeys,
            available: availableConfigs.length,
            inCooldown: totalKeys - availableConfigs.length,
            configs: availableConfigs.map(c => ({
                label: c.label,
                voiceId: c.voiceId,
                modelId: c.modelId
            }))
        },
        message: 'Use POST with { "text": "...", "voiceId": "...", "modelId": "...", "apiKey": "..." }'
    }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
    });
};