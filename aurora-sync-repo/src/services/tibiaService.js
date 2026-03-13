const { tibiaApiBaseUrl } = require('../config');
const { mapVocationToShort, normalizeSpaces } = require('../utils/formatters');

function buildCharacterUrl(name) {
  const trimmed = normalizeSpaces(name);
  return `${tibiaApiBaseUrl}/${encodeURIComponent(trimmed)}`;
}

function pickCharacterPayload(payload) {
  return (
    payload?.character?.character ||
    payload?.character ||
    payload?.data?.character ||
    payload?.data ||
    null
  );
}

function extractGuildName(character) {
  return (
    character?.guild?.name ||
    character?.guild?.guild ||
    character?.guild?.title ||
    character?.guild ||
    null
  );
}

async function fetchCharacter(name) {
  const response = await fetch(buildCharacterUrl(name), {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Tibia API responded with ${response.status}`);
  }

  const payload = await response.json();
  const character = pickCharacterPayload(payload);

  if (!character?.name) {
    throw new Error('Character not found');
  }

  const vocation = normalizeSpaces(character.vocation || 'Unknown');
  const level = Number(character.level || 0);
  const guildName = normalizeSpaces(extractGuildName(character) || '');

  return {
    name: normalizeSpaces(character.name),
    level,
    vocation,
    vocationShort: mapVocationToShort(vocation),
    guildName: guildName || null,
    hasGuild: Boolean(guildName),
    raw: payload,
  };
}

module.exports = { fetchCharacter };
