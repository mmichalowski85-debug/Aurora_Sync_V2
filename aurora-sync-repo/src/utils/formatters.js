const vocAliases = {
  knight: 'EK',
  'elite knight': 'EK',
  paladin: 'RP',
  'royal paladin': 'RP',
  sorcerer: 'MS',
  'master sorcerer': 'MS',
  druid: 'ED',
  'elder druid': 'ED',
  monk: 'EM',
  'exalted monk': 'EM',
};

function normalizeSpaces(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function mapVocationToShort(vocation) {
  const normalized = normalizeSpaces(vocation).toLowerCase();
  return vocAliases[normalized] || 'UNK';
}

function formatNickname(template, data) {
  return template
    .replace('{level}', String(data.level ?? '?'))
    .replace('{voc}', String(data.voc ?? 'UNK'))
    .replace('{name}', String(data.name ?? 'Unknown'));
}

function sanitizeRoleName(name) {
  return normalizeSpaces(name).slice(0, 100);
}

function toTitleCase(value) {
  return normalizeSpaces(value)
    .toLowerCase()
    .split(' ')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

module.exports = {
  normalizeSpaces,
  mapVocationToShort,
  formatNickname,
  sanitizeRoleName,
  toTitleCase,
};
