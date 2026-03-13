const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { registerMainCharacter } = require('../services/memberSyncService');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('register')
    .setDescription('Register your main Tibia character and sync nickname + roles.')
    .addStringOption((option) => option.setName('character').setDescription('Tibia character name').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ChangeNickname),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    try {
      const characterName = interaction.options.getString('character', true);
      const latest = await registerMainCharacter(interaction.member, characterName);

      await interaction.editReply(
        `✅ Registered **${latest.name}** | Level **${latest.level}** | Voc **${latest.vocationShort}** | Guild **${latest.guildName || 'No Guild'}**`,
      );
    } catch (error) {
      await interaction.editReply(`❌ ${error.message}`);
    }
  },
};
