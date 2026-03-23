import Redis from 'ioredis';

// Redis client configuration
export const redis = new Redis({
	host: '127.0.0.1',
	port: 6379,
	connectTimeout: 60000, // 60 seconds - handle long DLC pack loading
	retryStrategy: (times) => {
		// Keep retrying indefinitely during server startup
		const delay = Math.min(times * 200, 5000);
		if (times === 1) {
			console.log('🔄 Waiting for Redis connection (server may be loading DLC packs)...');
		}
		return delay;
	},
	maxRetriesPerRequest: null, // Unlimited retries per request
	enableReadyCheck: true,
	lazyConnect: true, // Don't block startup on Redis connection
	enableOfflineQueue: true,
	reconnectOnError: () => true // Always try to reconnect on error
});

// Connect asynchronously - keep trying without failing
redis.connect().catch(() => {
	// Silently continue - will keep retrying in background
});

redis.on('connect', () => {
	console.log('✅ Redis connected successfully');
});

redis.on('ready', () => {
	console.log('✅ Redis is ready to accept commands');
});

redis.on('error', (err) => {
	// Only log first error to avoid spam
	if (err.message.includes('ETIMEDOUT') || err.message.includes('ECONNREFUSED')) {
		// Suppress timeout/connection errors - will auto-retry
		return;
	}
	console.error('❌ Redis error:', err.message);
});

redis.on('reconnecting', (delay: any) => {
	if (delay === 200) { // Only log first reconnection attempt
		console.log('🔄 Reconnecting to Redis...');
	}
});

// Cache configuration
const CACHE_TTL = {
	short: 60, // 1 minute
	medium: 300, // 5 minutes
	long: 1800, // 30 minutes
	veryLong: 3600 // 1 hour
};

/**
 * Check if Redis is connected and ready
 */
export function isRedisConnected(): boolean {
	return redis.status === 'ready' || redis.status === 'connect';
}

/**
 * Transparent cache wrapper for any async function
 * Automatically handles cache-aside pattern
 */
export async function withCache<T>(
	key: string,
	fetcher: () => Promise<T>,
	ttl: number = CACHE_TTL.medium
): Promise<T> {
	// Skip cache if Redis is not connected
	if (!isRedisConnected()) {
		return await fetcher();
	}

	try {
		// Try to get from cache
		const cached = await redis.get(key);
		if (cached) {
			// Cache hit - silent for performance (enable in dev if needed)
			return JSON.parse(cached);
		}

		// Cache miss - fetch from database
		const data = await fetcher();

		// Store in cache (fire and forget)
		redis.setex(key, ttl, JSON.stringify(data)).catch(() => {});

		return data;
	} catch (error) {
		// If Redis fails, just fetch from DB
		console.warn('Cache error, falling back to DB:', error);
		return await fetcher();
	}
}

/**
 * Invalidate cache by key pattern
 */
export async function invalidateCache(pattern: string): Promise<void> {
	if (!isRedisConnected()) {
		return; // Skip if Redis is not connected
	}

	try {
		const keys = await redis.keys(pattern);
		if (keys.length > 0) {
			await redis.del(...keys);
		}
	} catch (error) {
		console.error('Cache invalidation error:', error);
	}
}

/**
 * Invalidate specific key
 */
export async function invalidateCacheKey(key: string): Promise<void> {
	if (!isRedisConnected()) {
		return; // Skip if Redis is not connected
	}

	try {
		await redis.del(key);
	} catch (error) {
		console.error('Cache key invalidation error:', error);
	}
}

export { CACHE_TTL };
