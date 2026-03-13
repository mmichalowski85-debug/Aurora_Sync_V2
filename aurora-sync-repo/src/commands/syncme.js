const { SlashCommandBuilder } = require('discord.js');
const { getMemberRecord } = require('../services/storageService');
const { syncMemberFromMain } = require('../services/memberSyncService');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('syncme')
    .setDescription('Force-sync your nickname and roles right now.'),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    try {
      const record = getMemberRecord(interaction.guild.id, interaction.user.id);
      if (!record) {
        throw new Error('No registration found');
      }

      const result = await syncMemberFromMain(interaction.member, record);
      const summary = result.changes.length > 0 ? result.changes.join(' | ') : 'no changes';
      await interaction.editReply(`✅ Sync complete: ${summary}`);
    } catch (error) {
      await interaction.editReply(`❌ ${error.message}`);
    }
  },
};
