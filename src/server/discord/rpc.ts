import axios from 'axios';
import * as http from 'http';

// RPC Configuration
const BOT_RPC_PORT = 3100;
const SERVER_RPC_PORT = 3101;

// RPC Storage
const serverProcHandlers = new Map<string, (...args: any[]) => any>();
const pendingServerRequests = new Map<string, any>();
let requestIdCounter = 0;
let rpcServer: http.Server | null = null;

/**
 * Generate unique request ID
 */
function generateRequestId(): string {
    return `req_${Date.now()}_${++requestIdCounter}`;
}

/**
 * Server-side: Register a procedure that can be called from Discord bot
 * @param eventName - Name of the procedure
 * @param callback - Handler function that can return a value
 */
export function addBotRpc(eventName: string, callback: (...args: any[]) => any): void {
    serverProcHandlers.set(eventName, callback);
    console.log(`[Server RPC] Registered bot RPC: ${eventName}`);
}

/**
 * Server-side: Call a procedure on Discord bot and await result
 * @param eventName - Name of the procedure
 * @param args - Arguments to pass
 * @returns Promise with result from bot
 */
export async function callBotProc(eventName: string, args: any[] = []): Promise<any> {
    const requestId = generateRequestId();

    try {
        // Send request to bot and await response
        const response = await axios.post(`http://localhost:${BOT_RPC_PORT}/rpc`, {
            requestId,
            eventName,
            args
        }, {
            timeout: 30000 // 30 second timeout
        });

        const { success, result, error } = response.data;

        if (success) {
            return result;
        } else {
            throw new Error(error || 'RPC call failed');
        }
    } catch (error: any) {
        if (error.code === 'ECONNREFUSED') {
            throw new Error(`Cannot connect to Discord bot RPC server`);
        } else if (error.code === 'ETIMEDOUT') {
            throw new Error(`RPC timeout: ${eventName}`);
        }
        throw error;
    }
}

/**
 * Create HTTP server for server RPC
 */
function createServerRpcServer(): http.Server {
    const server = http.createServer(async (req, res) => {
        if (req.method === 'POST' && req.url === '/rpc') {
            let body = '';

            req.on('data', chunk => {
                body += chunk.toString();
            });

            req.on('end', async () => {
                try {
                    const { requestId, eventName, args } = JSON.parse(body);

                    // Check if handler exists
                    const handler = serverProcHandlers.get(eventName);

                    if (!handler) {
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({
                            requestId,
                            success: false,
                            error: `No handler for procedure: ${eventName}`
                        }));
                        return;
                    }

                    // Execute handler
                    try {
                        const result = await handler(...(args || []));
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({
                            requestId,
                            success: true,
                            result
                        }));
                    } catch (handlerError: any) {
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({
                            requestId,
                            success: false,
                            error: handlerError.message
                        }));
                    }
                } catch (error) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid request' }));
                }
            });
        } else if (req.method === 'POST' && req.url === '/rpc-response') {
            // Handle response from bot
            let body = '';

            req.on('data', chunk => {
                body += chunk.toString();
            });

            req.on('end', () => {
                try {
                    const { requestId, success, result, error } = JSON.parse(body);

                    const pending = pendingServerRequests.get(requestId);
                    if (pending) {
                        clearTimeout(pending.timeout);
                        pendingServerRequests.delete(requestId);

                        if (success) {
                            pending.resolve(result);
                        } else {
                            pending.reject(new Error(error));
                        }
                    }

                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ received: true }));
                } catch (error) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid response' }));
                }
            });
        } else {
            res.writeHead(404);
            res.end('Not found');
        }
    });

    server.listen(SERVER_RPC_PORT, () => {
        console.log(`[Server RPC] RPC server listening on port ${SERVER_RPC_PORT}`);
    });

    return server;
}

/**
 * Initialize RPC system
 */
export function initializeRpc(): void {
    if (rpcServer) {
        console.log('[Server RPC] RPC already initialized');
        return;
    }

    rpcServer = createServerRpcServer();
    console.log('[Server RPC] RPC system initialized');
}

/**
 * Shutdown RPC system
 */
export function shutdownRpc(): void {
    if (rpcServer) {
        rpcServer.close();
        rpcServer = null;
        console.log('[Server RPC] RPC system shutdown');
    }
}
