import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import fetch from 'node-fetch';
export { renderers } from '../../renderers.mjs';

const prerender = false;
const ELEVENLABS_API_KEY_CONFIGS = [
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
  }
];
const DEFAULT_VOICE_ID = "Q1khAM9K4Mi6p5TK0ueC";
const DEFAULT_MODEL_ID = "eleven_flash_v2_5";
const CACHE_DIR = path.resolve("./public/cache/tts");
const MAX_CACHE_SIZE_MB = 3e4;
const MAX_FILE_AGE_HOURS = 30 * 24;
const LOCK_TIMEOUT_MS = 3e4;
const WAIT_TIMEOUT_MS = 1e4;
const MAX_TEXT_LENGTH = 5e3;
const apiKeyStatus = /* @__PURE__ */ new Map();
const API_KEY_COOLDOWN_MS = 6e4;
const MAX_FAILURES_BEFORE_COOLDOWN = 2;
const requestCounts = /* @__PURE__ */ new Map();
const RATE_LIMIT_WINDOW_MS = 6e4;
const MAX_REQUESTS_PER_WINDOW = 20;
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}
function generateCacheKey(text, voiceId, modelId) {
  const normalized = text.trim().toLowerCase();
  const hash = crypto.createHash("md5").update(`${voiceId}:${modelId}:${normalized}`).digest("hex");
  return `${hash}.mp3`;
}
function getLockFilePath(filePath) {
  return `${filePath}.lock`;
}
function getJsonFilePath(filePath) {
  return `${filePath}.json`;
}
function isProcessAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
function cleanStaleLock(lockFilePath) {
  try {
    if (!fs.existsSync(lockFilePath)) return false;
    const lockStats = fs.statSync(lockFilePath);
    const lockAge = Date.now() - lockStats.mtimeMs;
    if (lockAge > LOCK_TIMEOUT_MS) {
      const pidStr = fs.readFileSync(lockFilePath, "utf8").trim();
      const pid = parseInt(pidStr);
      if (isNaN(pid) || !isProcessAlive(pid)) {
        console.log(`[TTS Cache] Removing stale lock (age: ${lockAge}ms, pid: ${pid})`);
        fs.unlinkSync(lockFilePath);
        return true;
      }
    }
    return false;
  } catch (err) {
    console.error("[TTS Cache] Error checking stale lock:", err);
    return false;
  }
}
async function waitForFile(filePath, lockFilePath, timeoutMs = WAIT_TIMEOUT_MS) {
  const start = Date.now();
  const checkInterval = 200;
  while (Date.now() - start < timeoutMs) {
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      if (stats.size > 0) return true;
    }
    if (!fs.existsSync(lockFilePath)) {
      console.log("[TTS Cache] Lock released without file creation");
      return false;
    }
    await new Promise((res) => setTimeout(res, checkInterval));
  }
  return false;
}
function tryAcquireLock(lockFilePath) {
  try {
    cleanStaleLock(lockFilePath);
    fs.writeFileSync(lockFilePath, process.pid.toString(), { flag: "wx" });
    return true;
  } catch (err) {
    return false;
  }
}
function releaseLock(lockFilePath) {
  try {
    if (fs.existsSync(lockFilePath)) {
      fs.unlinkSync(lockFilePath);
    }
  } catch (err) {
    console.error("[TTS Cache] Error releasing lock:", err);
  }
}
function getAvailableApiKeyConfigs() {
  const now = Date.now();
  return ELEVENLABS_API_KEY_CONFIGS.filter((config) => {
    const status = apiKeyStatus.get(config.key);
    if (!status) return true;
    if (status.failures >= MAX_FAILURES_BEFORE_COOLDOWN) {
      const timeSinceFailure = now - status.lastFailure;
      if (timeSinceFailure < API_KEY_COOLDOWN_MS) {
        return false;
      }
      apiKeyStatus.delete(config.key);
    }
    return true;
  });
}
function markApiKeyFailure(apiKey) {
  const status = apiKeyStatus.get(apiKey) || { failures: 0, lastFailure: 0 };
  status.failures++;
  status.lastFailure = Date.now();
  apiKeyStatus.set(apiKey, status);
  console.log(`[TTS API] Key failure recorded (${status.failures} failures)`);
}
function markApiKeySuccess(apiKey) {
  apiKeyStatus.delete(apiKey);
}
async function generateTTSWithFailover(text, requestedVoiceId, requestedModelId, providedApiKey) {
  if (providedApiKey) {
    const voiceId = requestedVoiceId || DEFAULT_VOICE_ID;
    const modelId = requestedModelId || DEFAULT_MODEL_ID;
    console.log(`[TTS API] Using provided API key with voice: ${voiceId}, model: ${modelId}`);
    try {
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
        method: "POST",
        headers: {
          "xi-api-key": providedApiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text,
          model_id: modelId
        })
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const audioBuffer = Buffer.from(data.audio_base64, "base64");
      console.log(`[TTS API] Success with provided key`);
      return { audioBuffer, alignment: data.alignment, apiKey: providedApiKey, usedVoiceId: voiceId, usedModelId: modelId };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Unknown error";
      console.error(`[TTS API] Provided key failed:`, errorMsg);
      throw error;
    }
  }
  const availableConfigs = getAvailableApiKeyConfigs();
  if (availableConfigs.length === 0) {
    throw new Error("All API keys are currently in cooldown due to failures. Please try again later.");
  }
  let lastError = null;
  for (let i = 0; i < availableConfigs.length; i++) {
    const config = availableConfigs[i];
    const keyLabel = config.label || `Key #${i + 1}`;
    const voiceId = requestedVoiceId || config.voiceId;
    const modelId = requestedModelId || config.modelId;
    try {
      console.log(`[TTS API] Attempting with ${keyLabel} (voice: ${voiceId}, model: ${modelId})...`);
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
        method: "POST",
        headers: {
          "xi-api-key": config.key,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text,
          model_id: modelId
        })
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const audioBuffer = Buffer.from(data.audio_base64, "base64");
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
      lastError = error instanceof Error ? error : new Error("Unknown error");
      console.error(`[TTS API] ${keyLabel} failed:`, lastError.message);
      markApiKeyFailure(config.key);
      const errorMsg = lastError.message.toLowerCase();
      if (errorMsg.includes("quota") || errorMsg.includes("insufficient") || errorMsg.includes("unauthorized") || errorMsg.includes("invalid") || errorMsg.includes("authentication")) {
        console.log(`[TTS API] ${keyLabel} has auth/quota issue, trying next...`);
        continue;
      }
      throw lastError;
    }
  }
  throw new Error(`All API keys failed. Last error: ${lastError?.message || "Unknown"}`);
}
function cacheCleanup() {
  try {
    const now = Date.now();
    const files = fs.readdirSync(CACHE_DIR);
    let totalSize = 0;
    const fileStats = files.map((file) => {
      const filePath = path.join(CACHE_DIR, file);
      try {
        const stats = fs.statSync(filePath);
        return {
          file,
          filePath,
          size: stats.size,
          mtime: stats.mtimeMs,
          isLock: file.endsWith(".lock"),
          isMp3: file.endsWith(".mp3"),
          isJson: file.endsWith(".json")
        };
      } catch {
        return null;
      }
    }).filter(Boolean);
    const dataFiles = fileStats.filter((stat) => stat.isMp3 || stat.isJson);
    totalSize = dataFiles.reduce((sum, stat) => sum + stat.size, 0);
    const maxAge = MAX_FILE_AGE_HOURS * 60 * 60 * 1e3;
    fileStats.forEach((stat) => {
      if (!stat) return;
      const age = now - stat.mtime;
      if (stat.isLock && age > LOCK_TIMEOUT_MS) {
        cleanStaleLock(stat.filePath);
        return;
      }
      if (stat.isMp3 && age > maxAge) {
        const lockPath = getLockFilePath(stat.filePath);
        if (!fs.existsSync(lockPath)) {
          try {
            fs.unlinkSync(stat.filePath);
            console.log(`[TTS Cache] Deleted old file: ${stat.file}`);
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
      if (stat.isJson) {
        const mp3Path = stat.filePath.replace(".json", "");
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
    const maxSizeBytes = MAX_CACHE_SIZE_MB * 1024 * 1024;
    if (totalSize > maxSizeBytes) {
      const sortedMp3 = fileStats.filter((stat) => stat.isMp3).sort((a, b) => a.mtime - b.mtime);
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
    console.error("[TTS Cache] Error in cleanup:", error);
  }
}
function checkRateLimit(identifier) {
  const now = Date.now();
  const record = requestCounts.get(identifier);
  if (!record || now > record.resetTime) {
    requestCounts.set(identifier, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }
  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    return { allowed: false, resetIn: Math.ceil((record.resetTime - now) / 1e3) };
  }
  record.count++;
  return { allowed: true };
}
function cleanupRateLimits() {
  const now = Date.now();
  for (const [key, record] of requestCounts.entries()) {
    if (now > record.resetTime + 6e4) {
      requestCounts.delete(key);
    }
  }
}
setInterval(cacheCleanup, 10 * 60 * 1e3);
setInterval(cleanupRateLimits, 5 * 60 * 1e3);
const POST = async ({ request, clientAddress }) => {
  try {
    const identifier = clientAddress || "unknown";
    const rateCheck = checkRateLimit(identifier);
    if (!rateCheck.allowed) {
      return new Response(JSON.stringify({
        error: "Rate limit exceeded",
        message: `Too many requests. Try again in ${rateCheck.resetIn} seconds.`
      }), {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": rateCheck.resetIn.toString()
        }
      });
    }
    const body = await request.json();
    const { text, voiceId, modelId, apiKey: providedApiKey } = body;
    if (!text || typeof text !== "string") {
      return new Response(JSON.stringify({ error: "Valid text is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (text.length > MAX_TEXT_LENGTH) {
      return new Response(JSON.stringify({
        error: "Text too long",
        message: `Maximum length is ${MAX_TEXT_LENGTH} characters`
      }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    if (!providedApiKey && ELEVENLABS_API_KEY_CONFIGS.length === 0) {
      return new Response(JSON.stringify({
        error: "No API keys configured",
        message: "Please provide an API key or configure default keys"
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
    console.log(`[TTS] Request from ${identifier}: ${text.substring(0, 50)}...`);
    console.log(`[TTS] Requested voiceId: ${voiceId || "default"}, modelId: ${modelId || "default"}`);
    const firstAvailableConfig = ELEVENLABS_API_KEY_CONFIGS[0];
    const cacheVoiceId = voiceId || (providedApiKey ? DEFAULT_VOICE_ID : firstAvailableConfig.voiceId);
    const cacheModelId = modelId || (providedApiKey ? DEFAULT_MODEL_ID : firstAvailableConfig.modelId);
    console.log(`[TTS] Cache key using voiceId: ${cacheVoiceId}, modelId: ${cacheModelId}`);
    const filename = generateCacheKey(text, cacheVoiceId, cacheModelId);
    const filePath = path.join(CACHE_DIR, filename);
    const lockFilePath = getLockFilePath(filePath);
    const jsonPath = getJsonFilePath(filePath);
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      if (stats.size > 0) {
        let alignment = null;
        if (fs.existsSync(jsonPath)) {
          try {
            const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
            alignment = jsonData.alignment;
          } catch (err) {
            console.error("[TTS Cache] Error reading json:", err);
          }
        }
        console.log(`[TTS] Cache hit: ${filename}`);
        return new Response(JSON.stringify({
          audioUrl: `/cache/tts/${filename}`,
          alignment,
          cached: true
        }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      }
    }
    const lockAcquired = tryAcquireLock(lockFilePath);
    if (!lockAcquired) {
      console.log(`[TTS] Waiting for concurrent generation: ${filename}`);
      const fileReady = await waitForFile(filePath, lockFilePath);
      if (fileReady) {
        let alignment = null;
        if (fs.existsSync(jsonPath)) {
          try {
            const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
            alignment = jsonData.alignment;
          } catch (err) {
            console.error("[TTS Cache] Error reading json:", err);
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
          headers: { "Content-Type": "application/json" }
        });
      }
      return new Response(JSON.stringify({
        error: "TTS generation in progress",
        message: "Audio is being generated. Please retry in a few seconds."
      }), {
        status: 503,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": "5"
        }
      });
    }
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      if (stats.size > 0) {
        let alignment = null;
        if (fs.existsSync(jsonPath)) {
          try {
            const jsonData = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
            alignment = jsonData.alignment;
          } catch (err) {
            console.error("[TTS Cache] Error reading json:", err);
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
          headers: { "Content-Type": "application/json" }
        });
      }
    }
    const tempFilePath = `${filePath}.tmp`;
    const tempJsonPath = `${jsonPath}.tmp`;
    try {
      console.log(`[TTS] Generating audio: ${filename}`);
      const { audioBuffer, alignment, usedVoiceId, usedModelId } = await generateTTSWithFailover(
        text,
        voiceId,
        modelId,
        providedApiKey
      );
      fs.writeFileSync(tempFilePath, audioBuffer);
      const tempStats = fs.statSync(tempFilePath);
      if (tempStats.size === 0) {
        throw new Error("Generated audio file is empty");
      }
      if (alignment) {
        fs.writeFileSync(tempJsonPath, JSON.stringify({ alignment }));
      }
      fs.renameSync(tempFilePath, filePath);
      if (alignment) {
        fs.renameSync(tempJsonPath, jsonPath);
      }
      const fileSizeKB = (tempStats.size / 1024).toFixed(2);
      console.log(`[TTS] Generated: ${filename} (${fileSizeKB}KB)`);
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
        headers: { "Content-Type": "application/json" }
      });
    } catch (error) {
      try {
        if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
        if (fs.existsSync(tempJsonPath)) fs.unlinkSync(tempJsonPath);
      } catch {
      }
      releaseLock(lockFilePath);
      throw error;
    }
  } catch (error) {
    console.error("[TTS] Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({
      error: "Failed to process text-to-speech",
      details: errorMessage
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
const GET = async () => {
  const availableConfigs = getAvailableApiKeyConfigs();
  const totalKeys = ELEVENLABS_API_KEY_CONFIGS.length;
  return new Response(JSON.stringify({
    status: "operational",
    apiKeys: {
      total: totalKeys,
      available: availableConfigs.length,
      inCooldown: totalKeys - availableConfigs.length,
      configs: availableConfigs.map((c) => ({
        label: c.label,
        voiceId: c.voiceId,
        modelId: c.modelId
      }))
    },
    message: 'Use POST with { "text": "...", "voiceId": "...", "modelId": "...", "apiKey": "..." }'
  }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
    __proto__: null,
    GET,
    POST,
    prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
