import { NUI } from './nui/browser';
import { Config } from '@shared/config';

interface ThreeDMeMessage {
    id: number;
    playerId: number;
    text: string;
    timestamp: number;
}

interface PlayerMessageQueue {
    playerId: number;
    messages: Array<{ text: string; timestamp: number }>;
    currentMessage: { text: string; startTime: number } | null;
}

const messages: ThreeDMeMessage[] = [];
const playerQueues = new Map<number, PlayerMessageQueue>();
let messageIdCounter = 0;
const MESSAGE_DURATION = Config.ThreeDMe.Duration;
const FADE_START = 4000; // Start fading at 4 seconds

// Receive 3D me from server and add to queue
mp.events.add('client:threedme:add', (playerId: number, text: string) => {
    const timestamp = Date.now();

    // Get or create queue for this player
    let queue = playerQueues.get(playerId);
    if (!queue) {
        queue = {
            playerId,
            messages: [],
            currentMessage: null
        };
        playerQueues.set(playerId, queue);
    }

    // Add to queue
    queue.messages.push({ text, timestamp });

    // If no current message, start showing this one
    if (!queue.currentMessage) {
        processQueue(playerId);
    }
});

function processQueue(playerId: number) {
    const queue = playerQueues.get(playerId);
    if (!queue || queue.messages.length === 0) return;

    // Get next message from queue
    const nextMessage = queue.messages.shift();
    if (!nextMessage) return;

    // Set as current message
    queue.currentMessage = {
        text: nextMessage.text,
        startTime: Date.now()
    };

    // Create visible message
    const message: ThreeDMeMessage = {
        id: messageIdCounter++,
        playerId,
        text: nextMessage.text,
        timestamp: Date.now()
    };

    messages.push(message);
}

// Render loop - calculate positions and send to Vue
mp.events.add('render', () => {
    const now = Date.now();
    const toRemove: number[] = [];
    const renderData: Array<{
        id: number;
        text: string;
        screenX: number;
        screenY: number;
        opacity: number;
    }> = [];

    messages.forEach((message) => {
        const age = now - message.timestamp;

        // Check if expired
        if (age >= MESSAGE_DURATION) {
            toRemove.push(message.id);

            // Process next message in queue for this player
            const queue = playerQueues.get(message.playerId);
            if (queue) {
                queue.currentMessage = null;
                processQueue(message.playerId);
            }
            return;
        }

        // Get player by ID
        const player = mp.players.atRemoteId(message.playerId);
        if (!player || !player.handle) {
            toRemove.push(message.id);
            return;
        }

        // Get player position and add 1 to Z (above head)
        const playerPos = player.position;
        const worldPos = {
            x: playerPos.x,
            y: playerPos.y,
            z: playerPos.z + 1.0
        };

        // Convert to screen coordinates
        const screenCoords = mp.game.graphics.world3dToScreen2d(new mp.Vector3(worldPos.x, worldPos.y, worldPos.z));


        if (screenCoords) {
            // Calculate opacity (fade out in last second)
            let opacity = 1;
            if (age >= FADE_START) {
                const fadeProgress = (age - FADE_START) / (MESSAGE_DURATION - FADE_START);
                opacity = 1 - fadeProgress;
            }

            renderData.push({
                id: message.id,
                text: message.text,
                screenX: screenCoords.x * 1920, // Will be scaled in Vue based on window size
                screenY: screenCoords.y * 1080,
                opacity
            });
        }
    });

    // Remove expired messages
    if (toRemove.length > 0) {
        for (let i = messages.length - 1; i >= 0; i--) {
            if (toRemove.includes(messages[i].id)) {
                messages.splice(i, 1);
            }
        }
    }

    // Send to Vue for rendering
    if (renderData.length > 0) {
        NUI.call('threedme:update', JSON.stringify(renderData));
    } else {
        NUI.call('threedme:update', JSON.stringify([]));
    }
});
