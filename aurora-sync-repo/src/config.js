require('dotenv').config();

module.exports = {
  discordToken: process.env.DISCORD_TOKEN || '',
  clientId: process.env.CLIENT_ID || '',
  guildId: process.env.GUILD_ID || '',
  tibiaApiBaseUrl: process.env.TIBIA_API_BASE_URL || 'https://api.tibiadata.com/v4/character',
  syncIntervalMinutes: Number(process.env.SYNC_INTERVAL_MINUTES || 10),
  guestRoleName: process.env.DEFAULT_GUEST_ROLE || 'Guest',
  noGuildRoleName: process.env.DEFAULT_NO_GUILD_ROLE || 'No Guild',
  logChannelName: process.env.DEFAULT_LOG_CHANNEL || 'aurora-sync-log',
  autoCreateGuildRoles: String(process.env.AUTO_CREATE_GUILD_ROLES || 'true').toLowerCase() === 'true',
  maxAutoGuildRoles: Number(process.env.MAX_AUTO_GUILD_ROLES || 30),
  maxCharactersPerUser: 2,
  nicknameFormat: '[{level} {voc}] {name}',
  vocationRoleNames: {
    EK: 'Elite Knight',
    RP: 'Royal Paladin',
    MS: 'Master Sorcerer',
    ED: 'Elder Druid',
    EM: 'Exalted Monk'
  },
  startVisibilityChannels: ['welcome', 'register'],
};
