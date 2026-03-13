const { guestRoleName, logChannelName } = require('../config');
const { fetchCharacter } = require('./tibiaService');
const { syncNickname } = require('./nicknameService');
const { syncVocationRole, syncGuildRole, removeGuestRole } = require('./roleService');
const { getMemberRecord, saveMemberRecord } = require('./storageService');
const { logToChannel } = require('../utils/logger');

function buildDefaultRecord(member, characterData) {
  return {
    discordId: member.id,
    characters: [
      {
        name: characterData.name,
        isMain: true,
        level: characterData.level,
        vocation: characterData.vocation,
        vocationShort: characterData.vocationShort,
        guildName: characterData.guildName,
      },
    ],
    baseNick: characterData.name,
    updatedAt: new Date().toISOString(),
  };
}

function normalizeCharacterState(characterData, isMain = false) {
  return {
    name: characterData.name,
    isMain,
    level: characterData.level,
    vocation: characterData.vocation,
    vocationShort: characterData.vocationShort,
    guildName: characterData.guildName,
  };
}

function getMainCharacter(record) {
  return record?.characters?.find((item) => item.isMain) || record?.characters?.[0] || null;
}

async function syncMemberFromMain(member, record) {
  const mainCharacter = getMainCharacter(record);
  if (!mainCharacter) {
    throw new Error('Missing main character for member');
  }

  const latest = await fetchCharacter(mainCharacter.name);
  const nicknameResult = await syncNickname(member, latest, latest.name);
  const vocationRoleResult = await syncVocationRole(member, latest.vocationShort);
  const guildRoleResult = await syncGuildRole(member, latest.guildName);
  const guestRemoved = await removeGuestRole(member, guestRoleName);

  record.baseNick = latest.name;
  record.characters = record.characters.map((item) => (
    item.name.toLowerCase() === latest.name.toLowerCase()
      ? normalizeCharacterState(latest, item.isMain)
      : item
  ));
  record.updatedAt = new Date().toISOString();

  saveMemberRecord(member.guild.id, member.id, record);

  const changes = [];
  if (nicknameResult.changed) changes.push(`nick -> ${nicknameResult.nickname}`);
  if (vocationRoleResult.roleName) changes.push(`voc role -> ${vocationRoleResult.roleName}`);
  if (guildRoleResult.roleName) changes.push(`guild role -> ${guildRoleResult.roleName}`);
  if (guildRoleResult.created) changes.push('created new guild role');
  if (guestRemoved) changes.push(`removed ${guestRoleName}`);

  if (changes.length > 0) {
    await logToChannel(member.guild, logChannelName, `🔄 ${member.user.tag}: ${changes.join(' | ')}`);
  }

  return {
    latest,
    changes,
  };
}

async function registerMainCharacter(member, characterName) {
  const latest = await fetchCharacter(characterName);
  const existing = getMemberRecord(member.guild.id, member.id);
  const record = existing || buildDefaultRecord(member, latest);

  record.characters = [normalizeCharacterState(latest, true)];
  record.baseNick = latest.name;
  record.updatedAt = new Date().toISOString();

  saveMemberRecord(member.guild.id, member.id, record);
  await syncMemberFromMain(member, record);
  return latest;
}

async function addAltCharacter(member, characterName) {
  const latest = await fetchCharacter(characterName);
  const record = getMemberRecord(member.guild.id, member.id);

  if (!record) {
    throw new Error('You must register your main character first');
  }

  const alreadyExists = record.characters.some((item) => item.name.toLowerCase() === latest.name.toLowerCase());
  if (alreadyExists) {
    throw new Error('This character is already registered');
  }

  if (record.characters.length >= 2) {
    throw new Error('Maximum 2 characters per user');
  }

  record.characters.push(normalizeCharacterState(latest, false));
  record.updatedAt = new Date().toISOString();
  saveMemberRecord(member.guild.id, member.id, record);

  await logToChannel(member.guild, logChannelName, `➕ ${member.user.tag}: added alt ${latest.name}`);
  return latest;
}

async function removeAltCharacter(member, characterName) {
  const record = getMemberRecord(member.guild.id, member.id);
  if (!record) {
    throw new Error('No registration found');
  }

  const before = record.characters.length;
  record.characters = record.characters.filter(
    (item) => !(item.name.toLowerCase() === characterName.toLowerCase() && !item.isMain),
  );

  if (record.characters.length === before) {
    throw new Error('Alt character not found');
  }

  record.updatedAt = new Date().toISOString();
  saveMemberRecord(member.guild.id, member.id, record);
  await logToChannel(member.guild, logChannelName, `➖ ${member.user.tag}: removed alt ${characterName}`);
}

module.exports = {
  getMainCharacter,
  syncMemberFromMain,
  registerMainCharacter,
  addAltCharacter,
  removeAltCharacter,
};
