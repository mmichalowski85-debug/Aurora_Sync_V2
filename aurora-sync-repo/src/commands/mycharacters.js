const { SlashCommandBuilder } = require('discord.js');
const { getMemberRecord } = require('../services/storageService');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mycharacters')
    .setDescription('Show your registered characters.'),

  async execute(interaction) {
    const record = getMemberRecord(interaction.guild.id, interaction.user.id);

    if (!record) {
      await interaction.reply({ content: '❌ No characters registered yet.', ephemeral: true });
      return;
    }

    const lines = record.characters.map((character) => {
      const label = character.isMain ? 'MAIN' : 'ALT';
      return `• **${character.name}** — ${character.level} ${character.vocationShort} — ${character.guildName || 'No Guild'} — ${label}`;
    });

    await interaction.reply({
      content: `📜 Your characters:\n${lines.join('\n')}`,
      ephemeral: true,
    });
  },
};
