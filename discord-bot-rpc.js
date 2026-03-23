const http = require('http');
const axios = require('axios');

// RPC Configuration
const BOT_RPC_PORT = 3100;
const SERVER_RPC_PORT = 3101;

// RPC Storage
const botProcHandlers = new Map();      // Handlers registered in bot
const pendingBotRequests = new Map();    // Pending requests from bot to server
let requestIdCounter = 0;

/**
 * Generate unique request ID
 */
function generateRequestId() {
    return `req_${Date.now()}_${++requestIdCounter}`;
}

/**
 * Bot-side: Register a procedure that can be called from RageMP server
 * @param {string} eventName - Name of the procedure
 * @param {function} callback - Handler function that can return a value
 */
function addProc(eventName, callback) {
    botProcHandlers.set(eventName, callback);
    console.log(`[Bot RPC] Registered procedure: ${eventName}`);
}

/**
 * Bot-side: Call a procedure on RageMP server and await result
 * @param {string} eventName - Name of the procedure
 * @param {Array} args - Arguments to pass
 * @returns {Promise} Result from server
 */
async function callServerProc(eventName, args = []) {
    const requestId = generateRequestId();

    try {
        // Send request to server and await response
        const response = await axios.post(`http://localhost:${SERVER_RPC_PORT}/rpc`, {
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
    } catch (error) {
        if (error.code === 'ECONNREFUSED') {
            throw new Error(`Cannot connect to RageMP server RPC`);
        } else if (error.code === 'ETIMEDOUT') {
            throw new Error(`RPC timeout: ${eventName}`);
        }
        throw error;
    }
}

/**
 * Create HTTP server for bot RPC
 */
function createBotRpcServer() {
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
                    const handler = botProcHandlers.get(eventName);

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
                    } catch (handlerError) {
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
            // Handle response from server
            let body = '';

            req.on('data', chunk => {
                body += chunk.toString();
            });

            req.on('end', () => {
                try {
                    const { requestId, success, result, error } = JSON.parse(body);

                    const pending = pendingBotRequests.get(requestId);
                    if (pending) {
                        clearTimeout(pending.timeout);
                        pendingBotRequests.delete(requestId);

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

    server.listen(BOT_RPC_PORT, () => {
        console.log(`[Bot RPC] Server listening on port ${BOT_RPC_PORT}`);
    });

    return server;
}

module.exports = {
    addProc,
    callServerProc,
    createBotRpcServer,
    BOT_RPC_PORT,
    SERVER_RPC_PORT
};
