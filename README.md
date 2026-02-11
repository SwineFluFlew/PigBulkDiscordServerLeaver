# PigBulkDiscordServerLeaver

Tampermonkey userscript to list your Discord servers, multi-select them, and leave individually or all at once.

> ⚠️ Uses Discord private APIs and your auth token. This likely violates Discord's Terms of Service and may risk your account. Use at your own risk, ideally on a throwaway/test account.

## Usage
1. Install the userscript file `discord-quick-leave.user.js` in Tampermonkey.
2. Open https://discord.com/ in the browser.
3. Click the floating “Leave servers” button (bottom-right).
4. Click “Refresh list” to load your guilds (token is pulled from localStorage/webpack).
5. Select servers and click “Leave selected”, or click “Leave ALL”.
6. The log area in the modal shows progress; basic rate-limit retry is built in.

## Notes
- Fetches up to 200 guilds; adjust the API call if you need more.
- Handles simple 429s with a retry-after delay, then retries once recursively.
- Token is read locally; nothing is stored or sent elsewhere.

