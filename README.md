# Featherwick

A multiplayer 3D bird simulator that runs in a phone browser. No accounts and no build step: these files are the whole game.

Play: https://joshfranciscodes.github.io/bird-simulator/

- `v14/data.js` has the bird species, food, stones, jobs, hats, dances and townsfolk. Start here to change or add things.
- `v14/world.js` builds the home island, `v14/isles.js` everything around it (islands, landmarks, treasure spots), `v14/projects.js` the town hall projects, and `v14/nestart.js` the nests. `v14/bird.js` builds and animates the birds.
- `v14/main.js` is the game itself: flying, nests, jobs and panels.
- `v14/more.js` lists the fish, critters, shells, crops, recipes, rooms and friendship rewards. `v14/rooms.js` builds the insides of buildings, `v14/play.js` runs everything you can do (fishing, collecting, weaving, gardening, town projects, friendships), and `v14/games.js` has the mini-games.
- `v14/placed.js` is everything birds put down in the world, and `v14/kin.js` is grown-up chicks coming to visit.
- `v14/dates.js` has the things two birds do together: picnics, snuggling, duets and photos.
- `v14/net.js` is multiplayer. Everyone with the same flock code shares an encrypted channel over two free public MQTT relays (EMQX and HiveMQ), and phones switch to a direct WebRTC link when they can.
- The code lives in a folder named after its version. When publishing, rename that folder to the next number (`v15`), change it in `index.html` (`VERSION` and the two paths), in `inviteUrl` in `main.js` and here, and write the number in `version.txt`. Old pages see the new number and update themselves. Check in the Actions tab that the newest commit was the one deployed: two pushes close together can make GitHub skip the second. The `js` folder only catches phones that still hold a page from before version 5. Keep existing item ids, tree positions and save fields unchanged, because saved games depend on them.
- Progress is saved in each phone's browser.

To run it locally: `python3 -m http.server`, then open http://localhost:8000.

3D engine: [three.js](https://threejs.org) (MIT licence, in `vendor/`).
