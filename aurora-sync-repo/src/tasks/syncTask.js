const { syncIntervalMinutes, logChannelName } = require('../config');
const { getAllMemberRecords } = require('../services/storageService');
const { syncMemberFromMain } = require('../services/memberSyncService');
const { logToChannel } = require('../utils/logger');

function startSyncTask(client) {
  const intervalMs = Math.max(syncIntervalMinutes, 1) * 60 * 1000;

  setInterval(async () => {
    for (const guild of client.guilds.cache.values()) {
      const records = getAllMemberRecords(guild.id);
      let checked = 0;
      let updated = 0;
      let errors = 0;

      for (const entry of records) {
        try {
          const member = await guild.members.fetch(entry.userId);
          const result = await syncMemberFromMain(member, entry);
          checked += 1;
          if (result.changes.length > 0) updated += 1;
        } catch (error) {
          errors += 1;
          console.error(`[SYNC] ${guild.name} | ${entry.userId} | ${error.message}`);
        }
      }

      await logToChannel(
        guild,
        logChannelName,
        `⏱️ Auto sync finished | Checked: ${checked} | Updated: ${updated} | Errors: ${errors}`,
      );
    }
  }, intervalMs);
}

module.exports = { startSyncTask };
