const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getAllMemberRecords } = require('../services/storageService');
const { syncMemberFromMain } = require('../services/memberSyncService');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('scanall')
    .setDescription('Admin: scan and sync all registered users.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const records = getAllMemberRecords(interaction.guild.id);
    let checked = 0;
    let updated = 0;
    let errors = 0;

    for (const entry of records) {
      try {
        const member = await interaction.guild.members.fetch(entry.userId);
        const result = await syncMemberFromMain(member, entry);
        checked += 1;
        if (result.changes.length > 0) updated += 1;
      } catch (error) {
        errors += 1;
      }
    }

    await interaction.editReply(`✅ Scan done | Checked: **${checked}** | Updated: **${updated}** | Errors: **${errors}**`);
  },
};
