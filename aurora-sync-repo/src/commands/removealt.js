const { SlashCommandBuilder } = require('discord.js');
const { removeAltCharacter } = require('../services/memberSyncService');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('removealt')
    .setDescription('Remove your registered alt character.')
    .addStringOption((option) => option.setName('character').setDescription('Alt character name').setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    try {
      const characterName = interaction.options.getString('character', true);
      await removeAltCharacter(interaction.member, characterName);
      await interaction.editReply(`✅ Removed alt **${characterName}**`);
    } catch (error) {
      await interaction.editReply(`❌ ${error.message}`);
    }
  },
};
