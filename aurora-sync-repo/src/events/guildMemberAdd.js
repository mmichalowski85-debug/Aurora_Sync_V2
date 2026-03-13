const { guestRoleName, startVisibilityChannels } = require('../config');
const { ensureRole } = require('../services/roleService');
const { logToChannel } = require('../utils/logger');
const { logChannelName } = require('../config');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    try {
      const guestRole = await ensureRole(member.guild, guestRoleName, { createIfMissing: true, reason: 'Aurora Sync guest role' });
      if (!member.roles.cache.has(guestRole.id)) {
        await member.roles.add(guestRole, 'Aurora Sync auto guest role');
      }

      await logToChannel(
        member.guild,
        logChannelName,
        `👋 ${member.user.tag} joined. Guest role assigned. Starter channels expected: ${startVisibilityChannels.join(', ')}`,
      );
    } catch (error) {
      console.error('[guildMemberAdd] Failed:', error.message);
    }
  },
};
