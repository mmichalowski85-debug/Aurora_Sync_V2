async function logToChannel(guild, channelName, message) {
  if (!guild || !channelName) return;

  const channel = guild.channels.cache.find(
    (item) => item.name === channelName && item.isTextBased && item.isTextBased(),
  );

  if (!channel) {
    console.warn(`[LOG] Missing log channel: ${channelName}`);
    return;
  }

  try {
    await channel.send(message);
  } catch (error) {
    console.error('[LOG] Failed to send log message:', error.message);
  }
}

module.exports = { logToChannel };
