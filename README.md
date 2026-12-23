# Featherwick

A multiplayer 3D bird simulator that runs in a phone browser. No accounts and no build step: these files are the whole game.

Play: https://joshfranciscodes.github.io/bird-simulator/

- `js/data.js` has the bird species, food, stones, jobs, hats, dances and townsfolk. Start here to change or add things.
- `js/world.js` builds the home island, `js/isles.js` everything around it (islands, landmarks, treasure spots), `js/projects.js` the town hall projects, and `js/nestart.js` the nests. `js/bird.js` builds and animates the birds.
- `js/main.js` is the game itself: flying, nests, jobs and panels.
- `js/more.js` lists the fish, critters, shells, crops, recipes, rooms and friendship rewards. `js/rooms.js` builds the insides of buildings, `js/play.js` runs everything you can do (fishing, collecting, weaving, gardening, town projects, friendships), and `js/games.js` has the mini-games.
- `js/net.js` is multiplayer. Everyone with the same flock code shares an encrypted channel over two free public MQTT relays (EMQX and HiveMQ), and phones switch to a direct WebRTC link when they can.
- When publishing, raise every `v=` number in `index.html` so phones never mix old and new files. Keep existing item ids, tree positions and save fields unchanged, because saved games depend on them.
- Progress is saved in each phone's browser.

To run it locally: `python3 -m http.server`, then open http://localhost:8000.

3D engine: [three.js](https://threejs.org) (MIT licence, in `vendor/`).
