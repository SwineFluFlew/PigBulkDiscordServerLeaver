# Discord Pig - Bulk Leave Servers

Tampermonkey userscript that adds a toolbar button to Discord Web for bulk leaving servers.

![Discord Pig UI preview](./image.png)

## Warning
This uses Discord private APIs and your auth token. This could violate Discord's Terms of Service and may risk your account. Use at your own risk.

## Install Tampermonkey
1. Install Tampermonkey for your browser: https://www.tampermonkey.net/
2. Make sure it is enabled.

## Install
Option 1 (recommended): Install from GreasyFork
- https://greasyfork.org/en/scripts/565980-discord-pig-bulk-leave-servers

Option 2: Manual install (Tampermonkey)
1. Install `discord-quick-leave.user.js` into Tampermonkey.

Then:
1. Open https://discord.com/ in your browser.
2. Look for the orange button in the top bar near the Help (`?`) icon.

![Orange button location](./docs/orange-button.png)

## How It Works
- Uses your auth token to call Discord API endpoints to fetch your guild list and leave selected guilds.
- Shows servers in a 6-wide grid with icons (or acronym fallback).
- Includes basic rate-limit handling (429 retry).

## Usage
- Auth token should load automatically. If it does not, click `Get token`.
- If the token field is filled, click `Use token`, then click `Refresh list`.
- If neither works, you will need to find your auth token manually, paste it, and click `Use token`.
- Select the servers you want to leave and click `Leave selected`.

## Notes
- The token field is masked by default. You can unmask it with the checkbox.
- `/users/@me/guilds` is paginated (200 per request); the script fetches multiple pages as needed.
- Some stale folder entries may be ignored (Discord can keep folder metadata after you leave a guild).

