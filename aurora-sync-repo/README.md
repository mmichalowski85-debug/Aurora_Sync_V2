# Aurora Sync Bot

Small Discord bot for Tibia servers.

What it does:
- gives new members a `Guest` role on join
- lets users register with `/register character:<name>`
- changes nickname to `[level voc] CharacterName`
- assigns vocation roles (`Elite Knight`, `Royal Paladin`, `Master Sorcerer`, `Elder Druid`, `Exalted Monk`)
- assigns guild role
- can auto-create guild roles for non-Aurora guilds
- supports 2 characters per user (1 main + 1 alt)
- manual sync and automatic sync
- writes changes to a log channel

## Commands

### User
- `/register character:<name>` — register main character
- `/addalt character:<name>` — add second character
- `/removealt character:<name>` — remove alt
- `/mycharacters` — show saved characters
- `/syncme` — force sync nickname + roles

### Admin
- `/scanall` — sync all registered users

## Required bot permissions
- Manage Nicknames
- Manage Roles
- View Channels
- Send Messages

Important:
- the bot role must be **above** vocation roles and guild roles
- the bot role must be **above** members whose nicknames it should change

## Setup

### 1. Install
```bash
npm install
```

### 2. Create `.env`
Copy `.env.example` to `.env` and fill values.

### 3. Deploy commands
```bash
npm run deploy
```

### 4. Start bot
```bash
npm start
```

## Suggested server layout
- `#welcome`
- `#register`
- `#aurora-sync-log`

Give `Guest` access only to `#welcome` and `#register`.
After registration the bot removes `Guest`.

## Data storage
Data is stored in:
```txt
data/players.json
```

## Tibia API
This repo is prepared for TibiaData and by default points to:
```txt
https://api.tibiadata.com/v4/character
```
If your endpoint format differs, edit:
- `.env`
- `src/services/tibiaService.js`

## Important note about guild roles
If `AUTO_CREATE_GUILD_ROLES=true`, the bot will create a role for guilds it sees during registration/sync.
Example:
- `Aurora Pact`
- `Marines`
- `Red Rose`

To avoid role spam, a limit is set with:
```txt
MAX_AUTO_GUILD_ROLES
```

## Recommended first test
1. Invite bot to test server
2. Create `Guest` and log channel
3. Put bot role above class and guild roles
4. Run `/register character:<your character>`
5. Check nickname, vocation role, guild role and logs

## Known design choices
- main character controls nickname and main roles
- alt character is only stored, not shown in nickname
- nickname uses character name, not original Discord username
- if a character has no guild, the bot assigns `No Guild`
