const { SlashCommandBuilder } = require('discord.js');
const { addAltCharacter } = require('../services/memberSyncService');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addalt')
    .setDescription('Add a second Tibia character to your profile.')
    .addStringOption((option) => option.setName('character').setDescription('Alt character name').setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    try {
      const characterName = interaction.options.getString('character', true);
      const latest = await addAltCharacter(interaction.member, characterName);
      await interaction.editReply(`✅ Added alt **${latest.name}** (${latest.level} ${latest.vocationShort})`);
    } catch (error) {
      await interaction.editReply(`❌ ${error.message}`);
    }
  },
};
