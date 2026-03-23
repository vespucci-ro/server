# Discord Bot Integration

A standalone Discord bot with slash command and embed builder support, plus full RPC (Remote Procedure Call) communication with the RageMP server.

## Features

✅ Slash command support with SlashCommandBuilder  
✅ Rich embeds with EmbedBuilder  
✅ Token built into code (no .env needed)  
✅ Automatic command registration  
✅ Runs independently from RageMP  
✅ **Two-way RPC communication with RageMP server**  

## RPC Communication System

The bot includes a complete RPC system that allows:
- **Server → Bot**: Send Discord messages, embeds, and call bot functions
- **Bot → Server**: Get player info, trigger server actions, query game state

### Quick RPC Example

**Server-side:**
```typescript
import { callBotProc } from './discord';

// Send Discord notification
await callBotProc('sendDiscordMessage', ['channelId', 'Player joined!']);
```

**Bot-side:**
```javascript
// Get player count from server
const count = await callServerProc('getPlayerCount', []);
```

### RPC Documentation

- **[RPC_GUIDE.md](./RPC_GUIDE.md)** - Complete RPC documentation
- **[Quick Reference](../../../DISCORD_RPC_QUICK_REF.md)** - Quick reference guide
- **[examples.ts](./examples.ts)** - Example RPC usage

## Important Note

This bot runs **separately** from the RageMP server because RageMP uses an embedded older Node.js runtime that doesn't support modern discord.js. The bot file is located at `/root/server/discord-bot.js`.

## Setup

1. **Get your Discord Bot Token:**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to the "Bot" section and create a bot
   - Copy the bot token
   - Get your Application ID (Client ID) from the "General Information" section

2. **Configure the bot:**
   - Open `/root/server/discord-bot.js`
   - Replace `YOUR_BOT_TOKEN_HERE` with your actual bot token
   - Replace `YOUR_CLIENT_ID_HERE` with your application's client ID

3. **Invite the bot to your server:**
   - Use this URL format: `https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=2147483648&scope=bot%20applications.commands`
   - Replace `YOUR_CLIENT_ID` with your actual client ID

## Running the Bot

### Option 1: Using the startup script
```bash
./start-discord-bot.sh
```

### Option 2: Direct execution
```bash
node discord-bot.js
```

### Option 3: Using PM2 (recommended for production)
```bash
pm2 start discord-bot.js --name "discord-bot"
pm2 save
```

## Built-in Commands

### `/ping`
Shows bot latency and API response time

### `/server`
Displays Discord server information in an embed including:
- Server name
- Total members
- Creation date

### `/info <title> [description]`
Creates a custom embed with:
- **title** (required): The title of the embed
- **description** (optional): The description text

### `/players`
Shows RageMP server status (placeholder - can be integrated with your server)

## Adding New Commands

To add a new slash command, edit `/root/server/discord-bot.js`:

```javascript
// 1. Add command definition to the commands array
const commands = [
    // ... existing commands
    new SlashCommandBuilder()
        .setName('yourcommand')
        .setDescription('Your command description')
        .addStringOption(option =>
            option.setName('parameter')
                .setDescription('Parameter description')
                .setRequired(true))
        .toJSON(),
];

// 2. Add command handler in the interactionCreate event
else if (commandName === 'yourcommand') {
    const param = interaction.options.getString('parameter');
    await interaction.reply(`You said: ${param}`);
}
```

## Using EmbedBuilder

Example of creating a custom embed:

```javascript
const embed = new EmbedBuilder()
    .setColor(0x0099FF)
    .setTitle('Title')
    .setDescription('Description')
    .addFields(
        { name: 'Field 1', value: 'Value 1', inline: true },
        { name: 'Field 2', value: 'Value 2', inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Footer text' });

await interaction.reply({ embeds: [embed] });
```

## Features

- ✅ Slash command support with SlashCommandBuilder
- ✅ Rich embeds with EmbedBuilder
- ✅ Token built into code (no .env needed)
- ✅ Automatic command registration
- ✅ Error handling
- ✅ Ready event logging
- ✅ Runs independently from RageMP

## Notes

- The bot runs separately from the RageMP server
- Commands are automatically registered on bot startup
- All bot-related logs are prefixed with `[Discord Bot]`
- Restart the bot after making changes to commands


## Adding New Commands

To add a new slash command, edit `src/server/discord/bot.ts`:

```typescript
// 1. Add command definition to the commands array
const commands = [
    // ... existing commands
    new SlashCommandBuilder()
        .setName('yourcommand')
        .setDescription('Your command description')
        .toJSON(),
];

// 2. Add command handler in the interactionCreate event
else if (commandName === 'yourcommand') {
    await interaction.reply('Your response');
}
```

## Using EmbedBuilder

Example of creating a custom embed:

```typescript
const embed = new EmbedBuilder()
    .setColor(0x0099FF)
    .setTitle('Title')
    .setDescription('Description')
    .addFields(
        { name: 'Field 1', value: 'Value 1', inline: true },
        { name: 'Field 2', value: 'Value 2', inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Footer text' });

await interaction.reply({ embeds: [embed] });
```

## Features

- ✅ Slash command support with SlashCommandBuilder
- ✅ Rich embeds with EmbedBuilder
- ✅ Token built into server-side code
- ✅ Automatic command registration
- ✅ Error handling
- ✅ Ready event logging

## Notes

- The bot initializes automatically when the server starts
- Commands are automatically registered on bot startup
- All bot-related logs are prefixed with `[Discord Bot]`
