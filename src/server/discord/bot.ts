import { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, Interaction, ChatInputCommandInteraction } from 'discord.js';

// Discord Bot Configuration
const DISCORD_TOKEN = 'MTQwODkwMjYxMDAzNDg4ODc0NA.GIwC0Y.Qbvhf4mGfUYPSUwylBY-DRo7KZXY_-dKWDGdfw'; // Replace with your actual bot token
const CLIENT_ID = '1408902610034888744'; // Replace with your bot's client ID

// Create Discord client
export const discordClient = new Client({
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
];

// Register slash commands
async function registerCommands() {
    try {
        const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);

        console.log('[Discord Bot] Started refreshing application (/) commands.');

        await rest.put(
            Routes.applicationCommands(CLIENT_ID),
            { body: commands }
        );

        console.log('[Discord Bot] Successfully reloaded application (/) commands.');
    } catch (error) {
        console.error('[Discord Bot] Error registering commands:', error);
    }
}

// Handle interactions
discordClient.on('interactionCreate', async (interaction: Interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;

    // Ping command
    if (commandName === 'ping') {
        await interaction.reply('Pong! 🏓');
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
});

// Bot ready event
discordClient.on('ready', () => {
    console.log(`[Discord Bot] Logged in as ${discordClient.user?.tag}!`);
});

// Error handling
discordClient.on('error', (error) => {
    console.error('[Discord Bot] Error:', error);
});

// Initialize Discord Bot
export async function initializeDiscordBot() {
    try {
        console.log('[Discord Bot] Initializing Discord bot...');

        // Login to Discord
        await discordClient.login(DISCORD_TOKEN);

        // Register commands
        await registerCommands();

        console.log('[Discord Bot] Bot initialized successfully!');
    } catch (error) {
        console.error('[Discord Bot] Failed to initialize bot:', error);
    }
}

// Export utilities for creating embeds and commands elsewhere
export { SlashCommandBuilder, EmbedBuilder };
