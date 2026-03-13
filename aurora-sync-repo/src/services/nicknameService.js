const { nicknameFormat } = require('../config');
const { formatNickname } = require('../utils/formatters');

async function syncNickname(member, characterData, baseName) {
  const targetNickname = formatNickname(nicknameFormat, {
    level: characterData.level,
    voc: characterData.vocationShort,
    name: baseName || characterData.name,
  });

  if (member.displayName === targetNickname) {
    return { changed: false, nickname: targetNickname };
  }

  await member.setNickname(targetNickname, 'Aurora Sync update');
  return { changed: true, nickname: targetNickname };
}

module.exports = { syncNickname };
