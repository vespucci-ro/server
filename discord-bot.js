const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { addProc, callServerProc, createBotRpcServer } = require('./discord-bot-rpc');

// Discord Bot Configuration
const DISCORD_TOKEN = 'MTQwODkwMjYxMDAzNDg4ODc0NA.GIwC0Y.Qbvhf4mGfUYPSUwylBY-DRo7KZXY_-dKWDGdfw'; // Replace with your actual bot token
const CLIENT_ID = '1408902610034888744'; // Replace with your bot's client ID
const GUILD_ID = '1408889981216489604'; // Replace with your Discord server ID for instant command updates (leave null for global commands)

// Create Discord client
const discordClient = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ]
});

// Define slash commands
const commands = [
    new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Replies with Pong!')
        .toJSON(),

    new SlashCommandBuilder()
        .setName('server')
        .setDescription('Get server information')
        .toJSON(),

    new SlashCommandBuilder()
        .setName('info')
        .setDescription('Displays information in an embed')
        .addStringOption(option =>
            option.setName('title')
                .setDescription('The title of the embed')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('description')
                .setDescription('The description of the embed')
                .setRequired(false))
        .toJSON(),

    new SlashCommandBuilder()
        .setName('players')
        .setDescription('Get current online players count')
        .toJSON(),

    new SlashCommandBuilder()
        .setName('verify')
        .setDescription('Verify your account with the server')
        .addStringOption(option =>
            option.setName('code')
                .setDescription('The verification code from the game')
                .setRequired(true))
        .toJSON(),
];

// Register slash commands
async function registerCommands() {
    try {
        const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);

        console.log('[Discord Bot] Started refreshing application (/) commands.');

        // If GUILD_ID is set, register commands to specific guild (instant update)
        // Otherwise, register globally (takes up to 1 hour to propagate)
        if (GUILD_ID) {
            await rest.put(
                Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
                { body: commands }
            );
            console.log(`[Discord Bot] Successfully registered commands to guild ${GUILD_ID} (instant).`);
        } else {
            await rest.put(
                Routes.applicationCommands(CLIENT_ID),
                { body: commands }
            );
            console.log('[Discord Bot] Successfully registered global commands (may take up to 1 hour to appear).');
        }

    } catch (error) {
        console.error('[Discord Bot] Error registering commands:', error);
    }
}

// Handle interactions
discordClient.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;

    try {
        // Ping command
        if (commandName === 'ping') {
            const sent = await interaction.reply({ content: 'Pinging...', fetchReply: true });
            const latency = sent.createdTimestamp - interaction.createdTimestamp;

            await interaction.editReply(`Pong! 🏓\nLatency: ${latency}ms\nAPI Latency: ${Math.round(discordClient.ws.ping)}ms`);
        }

        // Server info command
        else if (commandName === 'server') {
            const embed = new EmbedBuilder()
                .setColor(0x0099FF)
                .setTitle('Server Information')
                .setDescription(`Information about ${interaction.guild?.name}`)
                .addFields(
                    { name: 'Server Name', value: interaction.guild?.name || 'Unknown', inline: true },
                    { name: 'Total Members', value: interaction.guild?.memberCount.toString() || '0', inline: true },
                    { name: 'Created At', value: interaction.guild?.createdAt.toDateString() || 'Unknown', inline: false }
                )
                .setTimestamp()
                .setFooter({ text: 'Server Bot' });

            await interaction.reply({ embeds: [embed] });
        }

        // Info command with custom embed
        else if (commandName === 'info') {
            const title = interaction.options.getString('title');
            const description = interaction.options.getString('description') || 'No description provided';

            const embed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle(title || 'Information')
                .setDescription(description)
                .setTimestamp()
                .setFooter({ text: 'Custom Info Embed' });

            await interaction.reply({ embeds: [embed] });
        }

        // Verify command
        else if (commandName === 'verify') {
            const code = interaction.options.getString('code').toUpperCase();

            try {
                // Call server to complete verification
                const result = await callServerProc('completeVerification', [code, interaction.user.id, interaction.user.tag]);

                if (result.success) {
                    const embed = new EmbedBuilder()
                        .setColor(0x00FF00)
                        .setTitle('✅ Verificare Reușită!')
                        .setDescription('Contul tău Discord a fost legat cu succes de contul de joc!')
                        .addFields(
                            { name: 'Discord', value: interaction.user.tag, inline: true },
                            { name: 'Status', value: 'Verificat', inline: true }
                        )
                        .setTimestamp()
                        .setFooter({ text: 'Server Verification System' });

                    await interaction.reply({ embeds: [embed], ephemeral: true });
                } else {
                    await interaction.reply({
                        content: `❌ ${result.error || 'Verificarea a eșuat. Codul poate fi invalid sau expirat.'}`,
                        ephemeral: true
                    });
                }
            } catch (error) {
                console.error('[Discord Bot] Error in verify command:', error);
                await interaction.reply({
                    content: '❌ Eroare la procesarea verificării. Încearcă din nou mai târziu.',
                    ephemeral: true
                });
            }
        }

        // Players command
        else if (commandName === 'players') {
            const embed = new EmbedBuilder()
                .setColor(0xFF9900)
                .setTitle('Server Status')
                .setDescription('RageMP Server Information')
                .addFields(
                    { name: '👥 Online Players', value: '0/100', inline: true },
                    { name: '🟢 Status', value: 'Online', inline: true }
                )
                .setTimestamp()
                .setFooter({ text: 'Server Stats' });

            await interaction.reply({ embeds: [embed] });
        }
    } catch (error) {
        console.error('[Discord Bot] Error handling command:', error);

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: 'There was an error executing this command!', ephemeral: true });
        } else {
            await interaction.reply({ content: 'There was an error executing this command!', ephemeral: true });
        }
    }
});

// Bot ready event
discordClient.on('ready', () => {
    console.log(`[Discord Bot] Logged in as ${discordClient.user?.tag}!`);
    console.log(`[Discord Bot] Bot is ready and serving ${discordClient.guilds.cache.size} server(s)`);
});

// Error handling
discordClient.on('error', (error) => {
    console.error('[Discord Bot] Client error:', error);
});

process.on('unhandledRejection', (error) => {
    console.error('[Discord Bot] Unhandled promise rejection:', error);
});

// Initialize Discord Bot
async function initializeDiscordBot() {
    try {
        console.log('[Discord Bot] Starting Discord bot...');

        // Login to Discord
        await discordClient.login(DISCORD_TOKEN);

        // Register commands after successful login
        await registerCommands();

        console.log('[Discord Bot] Bot initialized successfully!');
    } catch (error) {
        console.error('[Discord Bot] Failed to initialize bot:', error);
        process.exit(1);
    }
}

// Initialize RPC procedures
function setupRpcProcedures() {
    // Store verification codes: code -> { rgscId, playerName, timestamp }
    const verificationCodes = new Map();

    // Register verification code from server
    addProc('registerVerificationCode', async (code, rgscId, playerName) => {
        verificationCodes.set(code, {
            rgscId,
            playerName,
            timestamp: Date.now()
        });

        console.log(`[Bot RPC] Registered verification code: ${code} for player: ${playerName} (${rgscId})`);
        return { success: true };
    });

    // Check if user is in Discord server
    addProc('checkUserInServer', async (discordId) => {
        try {
            const guild = (GUILD_ID && discordClient.guilds.cache.get(GUILD_ID)) || discordClient.guilds.cache.first();

            if (!guild) {
                console.error('[Bot RPC] No guild found');
                return { inServer: false };
            }

            const member = await guild.members.fetch(discordId).catch(() => null);

            return { inServer: member !== null };
        } catch (error) {
            console.error('[Bot RPC] Error checking user in server:', error);
            return { inServer: false };
        }
    });

    // Example: Get online player count from server
    addProc('getOnlinePlayers', async () => {
        try {
            const result = await callServerProc('getPlayerCount', []);
            return result;
        } catch (error) {
            console.error('[Bot RPC] Error getting player count:', error);
            return 0;
        }
    });

    // Example: Send message to Discord channel
    addProc('sendDiscordMessage', async (channelId, message) => {
        try {
            const channel = await discordClient.channels.fetch(channelId);
            if (channel && channel.isTextBased()) {
                await channel.send(message);
                return { success: true };
            }
            return { success: false, error: 'Channel not found' };
        } catch (error) {
            console.error('[Bot RPC] Error sending message:', error);
            return { success: false, error: error.message };
        }
    });

    // Example: Send embed to Discord channel
    addProc('sendDiscordEmbed', async (channelId, embedData) => {
        try {
            const channel = await discordClient.channels.fetch(channelId);
            if (channel && channel.isTextBased()) {
                const embed = new EmbedBuilder()
                    .setColor(embedData.color || 0x0099FF)
                    .setTitle(embedData.title || 'Notification')
                    .setDescription(embedData.description || '');

                if (embedData.fields) {
                    embed.addFields(embedData.fields);
                }

                if (embedData.footer) {
                    embed.setFooter({ text: embedData.footer });
                }

                if (embedData.timestamp) {
                    embed.setTimestamp();
                }

                await channel.send({ embeds: [embed] });
                return { success: true };
            }
            return { success: false, error: 'Channel not found' };
        } catch (error) {
            console.error('[Bot RPC] Error sending embed:', error);
            return { success: false, error: error.message };
        }
    });

    console.log('[Bot RPC] Procedures registered');
}

// Start the bot and RPC server
async function startBot() {
    // Setup RPC server and procedures
    createBotRpcServer();
    setupRpcProcedures();

    // Initialize Discord bot
    await initializeDiscordBot();
}

startBot();
