const fs = require('node:fs');
const path = require('node:path');
const { REST, Routes } = require('discord.js');
const { discordToken, clientId, guildId } = require('./config');

if (!discordToken || !clientId || !guildId) {
  throw new Error('Missing DISCORD_TOKEN, CLIENT_ID or GUILD_ID in .env');
}

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  commands.push(command.data.toJSON());
}

const rest = new REST({ version: '10' }).setToken(discordToken);

(async () => {
  console.log(`Deploying ${commands.length} commands...`);
  await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
  console.log('Guild commands deployed successfully.');
})();
