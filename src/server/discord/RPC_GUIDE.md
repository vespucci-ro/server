# Discord Bot RPC System

Two-way communication system between RageMP server and Discord bot using HTTP-based RPC.

## Architecture

```
RageMP Server (Port 3101) <--HTTP--> Discord Bot (Port 3100)
```

Both processes can call procedures on each other and await results.

## Server-Side API (RageMP)

### Import
```typescript
import { addBotRpc, callBotProc } from './discord';
```

### Functions

#### `callBotProc(eventName: string, args: any[]): Promise<any>`
Call a procedure on the Discord bot and await the result.

```typescript
// Call Discord bot procedure
const result = await callBotProc('sendDiscordMessage', ['channelId', 'Hello from server!']);
```

#### `addBotRpc(eventName: string, callback: Function): void`
Register a procedure that the Discord bot can call. The callback can return a value.

```typescript
// Register procedure that bot can call
addBotRpc('getPlayerCount', () => {
    return mp.players.length;
});

// With parameters
addBotRpc('getPlayerInfo', (playerId: number) => {
    const player = mp.players.at(playerId);
    return {
        id: player.id,
        name: player.name,
        ping: player.ping
    };
});
```

## Discord Bot API

### Import
```javascript
const { addProc, callServerProc } = require('./discord-bot-rpc');
```

### Functions

#### `callServerProc(eventName: string, args: Array): Promise<any>`
Call a procedure on the RageMP server and await the result.

```javascript
// Call server procedure
const playerCount = await callServerProc('getPlayerCount', []);
console.log(`Players online: ${playerCount}`);
```

#### `addProc(eventName: string, callback: Function): void`
Register a procedure that the RageMP server can call. The callback can return a value.

```javascript
// Register procedure that server can call
addProc('sendDiscordMessage', async (channelId, message) => {
    const channel = await discordClient.channels.fetch(channelId);
    await channel.send(message);
    return { success: true };
});
```

## Built-in Procedures

### Server → Bot

#### `sendDiscordMessage`
Send a message to a Discord channel.
```typescript
await callBotProc('sendDiscordMessage', ['channelId', 'Message text']);
```

#### `sendDiscordEmbed`
Send an embed to a Discord channel.
```typescript
await callBotProc('sendDiscordEmbed', ['channelId', {
    title: 'Server Alert',
    description: 'Player joined the server',
    color: 0x00FF00,
    fields: [
        { name: 'Player', value: 'John Doe', inline: true },
        { name: 'ID', value: '123', inline: true }
    ],
    timestamp: true,
    footer: 'Server Notifications'
}]);
```

### Bot → Server

#### `getPlayerCount`
Get current online player count.
```javascript
const count = await callServerProc('getPlayerCount', []);
```

#### `getPlayerInfo`
Get information about a specific player.
```javascript
const info = await callServerProc('getPlayerInfo', [playerId]);
```

#### `getAllPlayers`
Get list of all online players.
```javascript
const players = await callServerProc('getAllPlayers', []);
```

## Example Usage

### Server-Side: Send notification when player joins

```typescript
import { callBotProc } from './discord';

mp.events.add('playerJoin', async (player: PlayerMp) => {
    try {
        await callBotProc('sendDiscordEmbed', ['YOUR_CHANNEL_ID', {
            title: '🟢 Player Joined',
            description: `${player.name} has joined the server`,
            color: 0x00FF00,
            fields: [
                { name: 'Player Name', value: player.name, inline: true },
                { name: 'Player ID', value: player.id.toString(), inline: true },
                { name: 'Players Online', value: mp.players.length.toString(), inline: true }
            ],
            timestamp: true,
            footer: 'Server Events'
        }]);
    } catch (error) {
        console.error('Failed to send Discord notification:', error);
    }
});
```

### Server-Side: Custom RPC for admin commands

```typescript
import { addBotRpc } from './discord';

// Allow Discord bot to kick players
addBotRpc('kickPlayer', (playerId: number, reason: string) => {
    const player = mp.players.at(playerId);
    
    if (!player) {
        return { success: false, error: 'Player not found' };
    }
    
    player.kick(reason);
    return { success: true, message: `Kicked ${player.name}` };
});

// Allow Discord bot to broadcast messages
addBotRpc('broadcastMessage', (message: string) => {
    mp.players.broadcast(message);
    return { success: true, playersNotified: mp.players.length };
});
```

### Bot-Side: Discord command to get player list

```javascript
const { addProc, callServerProc } = require('./discord-bot-rpc');

discordClient.on('interactionCreate', async (interaction) => {
    if (interaction.commandName === 'players') {
        try {
            const players = await callServerProc('getAllPlayers', []);
            
            const embed = new EmbedBuilder()
                .setColor(0x0099FF)
                .setTitle(`Players Online: ${players.length}`)
                .setDescription(players.map(p => `${p.name} (ID: ${p.id})`).join('\n') || 'No players online')
                .setTimestamp();
            
            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            await interaction.reply('Failed to get player list');
        }
    }
});
```

### Bot-Side: Discord command to kick player

```javascript
// Add slash command
new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a player from the server')
    .addIntegerOption(option =>
        option.setName('playerid')
            .setDescription('Player ID to kick')
            .setRequired(true))
    .addStringOption(option =>
        option.setName('reason')
            .setDescription('Reason for kick')
            .setRequired(true))

// Handle command
if (interaction.commandName === 'kick') {
    const playerId = interaction.options.getInteger('playerid');
    const reason = interaction.options.getString('reason');
    
    try {
        const result = await callServerProc('kickPlayer', [playerId, reason]);
        
        if (result.success) {
            await interaction.reply(`✅ ${result.message}`);
        } else {
            await interaction.reply(`❌ ${result.error}`);
        }
    } catch (error) {
        await interaction.reply('Failed to kick player');
    }
}
```

## Error Handling

All RPC calls have a 30-second timeout and should be wrapped in try-catch:

```typescript
try {
    const result = await callBotProc('procedureName', [args]);
    // Handle success
} catch (error) {
    console.error('RPC failed:', error);
    // Handle error
}
```

## Configuration

Ports are configured in both files:
- Bot RPC Port: `3100` (Discord bot listens here)
- Server RPC Port: `3101` (RageMP server listens here)

## Testing

1. **Start both processes:**
   ```bash
   server restart  # Starts both RageMP and Discord bot
   ```

2. **Check logs:**
   ```bash
   # Discord bot logs
   tail -f /var/log/discord_bot.log
   
   # Look for:
   # [Bot RPC] Server listening on port 3100
   # [Bot RPC] Procedures registered
   ```

3. **Test RPC call from server console or code:**
   ```typescript
   // In any server file
   import { callBotProc } from './discord';
   
   callBotProc('getOnlinePlayers', []).then(console.log);
   ```

## Troubleshooting

**Connection refused:**
- Make sure both processes are running
- Check ports are not blocked
- Verify firewall settings

**Timeout errors:**
- Check if handler is registered
- Verify handler doesn't throw errors
- Increase timeout if needed (default 30s)

**Handler not found:**
- Verify procedure is registered with `addProc` or `addBotRpc`
- Check spelling of procedure name
- Ensure initialization order is correct
