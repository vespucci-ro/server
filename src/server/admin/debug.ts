
import * as v8 from "v8";
import * as fs from "fs";
import * as path from "path";
import { Chat } from "@/chat";

// Register the command to toggle debug mode
Chat.RegisterCommand('dl', (player: PlayerMp) => {
    player.call('client:debug:toggle');
}, 1);

// /savedump — write a V8 heap snapshot to /root/server/dumps/
Chat.RegisterCommand('savedump', (player: PlayerMp) => {
    try {
        // Bundle outputs to packages/core/index.js, so __dirname = packages/core at runtime.
        const dumpsDir = path.resolve(__dirname, '..', '..', 'dumps');

        if (!fs.existsSync(dumpsDir)) {
            fs.mkdirSync(dumpsDir, { recursive: true });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filePath = path.join(dumpsDir, `heap-${timestamp}.heapsnapshot`);

        v8.writeHeapSnapshot(filePath);

        const sizeKB = Math.round(fs.statSync(filePath).size / 1024);
        console.log(`[HeapDump] Saved by ${player.name} → ${filePath} (${sizeKB} KB)`);
        Chat.SendMessageToPlayer(player, `Heap snapshot saved: dumps/heap-${timestamp}.heapsnapshot (${sizeKB} KB)`, 'system');
    } catch (err) {
        console.error(`[HeapDump] Failed:`, err);
        Chat.SendMessageToPlayer(player, `Heap snapshot failed: ${err}`, 'system');
    }
}, 6);
