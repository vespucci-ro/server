import { Keybinds } from "@/keybinds";

export type ProfilerResult = {
    id: string;
    avg: number;
    last: number;
    max: number;
    count: number;
    category: 'event' | 'keybind';
};

type ProfilerData = {
    totalTime: number;
    count: number;
    lastTime: number;
    maxTime: number;
    category: 'event' | 'keybind';
};

export class Profiler {
    private static data: Map<string, ProfilerData> = new Map();
    private static startTimes: Map<string, number> = new Map();
    private static paused: boolean = false;

    public static begin(id: string) {
        if (this.paused) return;
        this.startTimes.set(id, Date.now());
    }

    public static end(id: string, category: 'event' | 'keybind' = 'event') {
        if (this.paused) return;
        const start = this.startTimes.get(id);
        if (start === undefined) return;

        const duration = (Date.now() - start) * 1000; // Convert to microseconds (µs)

        let d = this.data.get(id);
        if (!d) {
            d = { totalTime: 0, count: 0, lastTime: 0, maxTime: 0, category };
            this.data.set(id, d);
        }

        d.totalTime += duration;
        d.count++;
        d.lastTime = duration;
        if (duration > d.maxTime) d.maxTime = duration;
    }

    public static getResults(): ProfilerResult[] {
        return Array.from(this.data.entries()).map(([id, d]) => ({
            id,
            avg: d.totalTime / d.count,
            last: d.lastTime,
            max: d.maxTime,
            count: d.count,
            category: d.category
        })).sort((a, b) => b.last - a.last);
    }

    public static pause() {
        this.paused = true;
    }

    public static resume() {
        this.paused = false;
    }

    public static isPaused(): boolean {
        return this.paused;
    }

    public static reset() {
        this.data.clear();
        this.startTimes.clear();
    }

    /**
     * Wrap a function with profiling
     */
    public static profile<T extends Function>(id: string, fn: T): T {
        return ((...args: any[]) => {
            this.begin(id);
            const result = fn(...args);
            this.end(id);
            return result;
        }) as any;
    }

    /**
     * Decorator for profiling class methods
     */
    public static monitor(id?: string) {
        return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
            const originalMethod = descriptor.value;
            const profilerId = id || propertyKey;

            descriptor.value = function (...args: any[]) {
                Profiler.begin(profilerId);
                const result = originalMethod.apply(this, args);
                Profiler.end(profilerId);
                return result;
            };

            return descriptor;
        };
    }
}

// Global auto-profiling for mp.events.add
const originalAdd = mp.events.add;
// @ts-ignore
mp.events.add = (name: string | { [key: string]: Function }, handler?: any) => {
    if (typeof name === 'string' && typeof handler === 'function') {
        const wrapped = (...args: any[]) => {
            Profiler.begin(name);
            const result = handler(...args);
            Profiler.end(name, 'event');
            return result;
        };
        return originalAdd(name, wrapped);
    } else if (typeof name === 'object') {
        const wrappedObj: { [key: string]: Function } = {};
        for (const key in name) {
            const originalHandler = name[key];
            wrappedObj[key] = (...args: any[]) => {
                Profiler.begin(key);
                const result = originalHandler(...args);
                Profiler.end(key, 'event');
                return result;
            };
        }
        return originalAdd(wrappedObj);
    }
    // @ts-ignore
    return originalAdd(name, handler);
};

// Hijack Timers for performance monitoring (DISABLED due to RageMP read-only restrictions)
/*
try {
    const originalSetInterval = setInterval;
    // ...
} catch (e) {
    console.log("[PROFILER] Timers are read-only, skipping auto-profiling for intervals.");
}
*/

