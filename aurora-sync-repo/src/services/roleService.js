const { PermissionsBitField } = require('discord.js');
const {
  vocationRoleNames,
  noGuildRoleName,
  autoCreateGuildRoles,
  maxAutoGuildRoles,
} = require('../config');
const { sanitizeRoleName } = require('../utils/formatters');
const { addAutoGuildRole, getAutoGuildRoles } = require('./storageService');

function findRoleByName(guild, name) {
  return guild.roles.cache.find((role) => role.name === name) || null;
}

async function ensureRole(guild, roleName, options = {}) {
  const safeName = sanitizeRoleName(roleName);
  let role = findRoleByName(guild, safeName);

  if (!role && options.createIfMissing) {
    if (!guild.members.me.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
      throw new Error('Bot is missing Manage Roles permission');
    }

    role = await guild.roles.create({
      name: safeName,
      reason: options.reason || 'Aurora Sync auto-created role',
      mentionable: false,
      hoist: false,
    });
  }

  return role;
}

async function syncVocationRole(member, vocationShort) {
  const targetRoleName = vocationRoleNames[vocationShort];
  if (!targetRoleName) {
    return { changed: false, roleName: null };
  }

  const allVocRoleNames = Object.values(vocationRoleNames);
  const rolesToRemove = member.roles.cache.filter((role) => allVocRoleNames.includes(role.name) && role.name !== targetRoleName);

  if (rolesToRemove.size > 0) {
    await member.roles.remove(rolesToRemove, 'Aurora Sync vocation role cleanup');
  }

  const targetRole = await ensureRole(member.guild, targetRoleName, { createIfMissing: true });
  if (!member.roles.cache.has(targetRole.id)) {
    await member.roles.add(targetRole, 'Aurora Sync vocation role sync');
    return { changed: true, roleName: targetRoleName };
  }

  return { changed: rolesToRemove.size > 0, roleName: targetRoleName };
}

async function syncGuildRole(member, guildName) {
  const trackedAutoRoles = new Set(getAutoGuildRoles(member.guild.id));
  const removableGuildRoles = member.roles.cache.filter(
    (role) => trackedAutoRoles.has(role.name) || role.name === noGuildRoleName,
  );

  if (!guildName) {
    if (removableGuildRoles.size > 0) {
      await member.roles.remove(removableGuildRoles, 'Aurora Sync no-guild cleanup');
    }

    const noGuildRole = await ensureRole(member.guild, noGuildRoleName, { createIfMissing: true });
    if (!member.roles.cache.has(noGuildRole.id)) {
      await member.roles.add(noGuildRole, 'Aurora Sync no-guild role sync');
    }

    return { changed: true, roleName: noGuildRoleName, created: false };
  }

  const safeGuildRoleName = sanitizeRoleName(guildName);
  let targetRole = findRoleByName(member.guild, safeGuildRoleName);
  let created = false;

  if (!targetRole) {
    if (!autoCreateGuildRoles) {
      throw new Error(`Guild role does not exist and auto-create is disabled: ${safeGuildRoleName}`);
    }

    const autoRoles = getAutoGuildRoles(member.guild.id);
    if (autoRoles.length >= maxAutoGuildRoles) {
      throw new Error(`Auto guild role limit reached (${maxAutoGuildRoles})`);
    }

    targetRole = await ensureRole(member.guild, safeGuildRoleName, {
      createIfMissing: true,
      reason: 'Aurora Sync auto-created guild role',
    });
    addAutoGuildRole(member.guild.id, safeGuildRoleName);
    created = true;
  } else if (!trackedAutoRoles.has(safeGuildRoleName)) {
    addAutoGuildRole(member.guild.id, safeGuildRoleName);
  }

  const rolesToRemove = member.roles.cache.filter(
    (role) => role.name !== safeGuildRoleName && (trackedAutoRoles.has(role.name) || role.name === noGuildRoleName),
  );

  if (rolesToRemove.size > 0) {
    await member.roles.remove(rolesToRemove, 'Aurora Sync guild role cleanup');
  }

  if (!member.roles.cache.has(targetRole.id)) {
    await member.roles.add(targetRole, 'Aurora Sync guild role sync');
    return { changed: true, roleName: safeGuildRoleName, created };
  }

  return { changed: rolesToRemove.size > 0 || created, roleName: safeGuildRoleName, created };
}

async function removeGuestRole(member, guestRoleName) {
  const guestRole = findRoleByName(member.guild, guestRoleName);
  if (guestRole && member.roles.cache.has(guestRole.id)) {
    await member.roles.remove(guestRole, 'Aurora Sync registration completed');
    return true;
  }
  return false;
}

module.exports = {
  syncVocationRole,
  syncGuildRole,
  removeGuestRole,
  ensureRole,
};
