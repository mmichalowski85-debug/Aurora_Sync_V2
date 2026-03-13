const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'players.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify({ guilds: {} }, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const parsed = JSON.parse(raw || '{}');

  if (!parsed.guilds || typeof parsed.guilds !== 'object') {
    parsed.guilds = {};
  }

  return parsed;
}

function writeDb(data) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function ensureGuild(db, guildId) {
  if (!db.guilds[guildId]) {
    db.guilds[guildId] = { members: {}, meta: { autoGuildRoles: [] } };
  }

  if (!db.guilds[guildId].members) {
    db.guilds[guildId].members = {};
  }

  if (!db.guilds[guildId].meta) {
    db.guilds[guildId].meta = { autoGuildRoles: [] };
  }

  if (!Array.isArray(db.guilds[guildId].meta.autoGuildRoles)) {
    db.guilds[guildId].meta.autoGuildRoles = [];
  }

  return db.guilds[guildId];
}

function getGuildData(guildId) {
  const db = readDb();
  return ensureGuild(db, guildId);
}

function getMemberRecord(guildId, userId) {
  const db = readDb();
  const guildData = ensureGuild(db, guildId);
  return guildData.members[userId] || null;
}

function saveMemberRecord(guildId, userId, record) {
  const db = readDb();
  const guildData = ensureGuild(db, guildId);
  guildData.members[userId] = record;
  writeDb(db);
  return record;
}

function deleteMemberRecord(guildId, userId) {
  const db = readDb();
  const guildData = ensureGuild(db, guildId);
  delete guildData.members[userId];
  writeDb(db);
}

function getAllMemberRecords(guildId) {
  const db = readDb();
  const guildData = ensureGuild(db, guildId);
  return Object.entries(guildData.members).map(([userId, record]) => ({ userId, ...record }));
}

function addAutoGuildRole(guildId, roleName) {
  const db = readDb();
  const guildData = ensureGuild(db, guildId);
  if (!guildData.meta.autoGuildRoles.includes(roleName)) {
    guildData.meta.autoGuildRoles.push(roleName);
  }
  writeDb(db);
}

function getAutoGuildRoles(guildId) {
  const db = readDb();
  const guildData = ensureGuild(db, guildId);
  return guildData.meta.autoGuildRoles;
}

module.exports = {
  getGuildData,
  getMemberRecord,
  saveMemberRecord,
  deleteMemberRecord,
  getAllMemberRecords,
  addAutoGuildRole,
  getAutoGuildRoles,
};
