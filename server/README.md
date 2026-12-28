# The town server

The neighbors think here. All of them can talk, and a conversation can bring any of them to life. The game itself is only files on GitHub Pages and has nowhere to keep a secret, so this little server holds the key to Claude, the neighbors' memories, the story of the islands and everything that was wished for. It runs on Cloudflare Workers with one Durable Object, and the free plan is enough.

Without it, or for a flock it does not know, the game works as it always did.

## Setting it up

1. In the Cloudflare dashboard: Workers & Pages, Create, connect this repository, name `featherwick-town`, root directory `server`. Every push to `main` then updates it.
2. In its Settings, under Variables and Secrets, add two secrets. **They belong there and nowhere else: this repository is public.**
   - `ANTHROPIC_API_KEY`: a key from the Claude Console.
   - `FLOCK_CODE`: the flock code whose players may talk with the neighbors. Several are separated by commas.
3. Open the server's address in a browser. It says `"key": true, "flock": true` when both are set.
4. Put the address in `town.json` in the main folder, like `{ "url": "https://featherwick-town.someone.workers.dev" }`. No new version of the game is needed.

## Spending

Every call is counted. Neighbors stop thinking by themselves at 70% of the day's money, so that the rest is left for talking with players and for wishes. At the limit they go back to their ordinary selves until the next day (midnight, Pacific standard time). `DAILY_USD` (6 when not set) and `MONTHLY_USD` (180 when not set) can be changed next to the secrets. Nobody thinks while nobody is playing. The journal's Wishes page shows what was spent. The count uses list prices in `src/claude.js`, so set a spend limit in the Claude Console too.

## The files

- `src/cast.js`: neighbors with a character written for them. Everybody else is known by the card the game sends when you talk with them (name, their lines, what they do).
- `src/world.js`: the places they know and what can be done there. The numbers match the game.
- `src/town.js`: everything that happens: thinking, talking, moving, the story, wishes.
- `src/make.js`: what a wished-for thing is made of, and how Claude is told to make one.
- `src/claude.js`: the calls to Claude and what they cost.

Something told to a neighbor in confidence is never shown to that neighbor's mind when it talks with somebody else or writes the story.

## Trying it on a computer

`npm install`, copy `.dev.vars.example` to `.dev.vars` and fill it in, `npm run dev`, then open the game from a local web server with `?test&town=ws://localhost:8787`. `npm test` runs everything against a stand-in for Claude (`test/fake-claude.mjs`), which costs nothing.
