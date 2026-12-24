# Featherwick

A multiplayer 3D bird simulator that runs in a phone browser. No accounts and no build step: these files are the whole game.

Play: https://joshfranciscodes.github.io/bird-simulator/

- `v20/data.js` has the bird species, food, stones, jobs, hats, dances and townsfolk. Start here to change or add things.
- `v20/world.js` builds the home island, `v20/isles.js` everything around it (islands, landmarks, treasure spots), `v20/projects.js` the town hall projects, and `v20/nestart.js` the nests. `v20/bird.js` builds and animates the birds.
- `v20/main.js` is the game itself: flying, nests, jobs and panels.
- `v20/more.js` lists the fish, critters, shells, crops, recipes, rooms and friendship rewards. `v20/rooms.js` builds the insides of buildings, `v20/play.js` runs everything you can do (fishing, collecting, weaving, gardening, town projects, friendships), and `v20/games.js` has the mini-games.
- `v20/placed.js` is everything birds put down in the world, and `v20/kin.js` is grown-up chicks coming to visit.
- `v20/dates.js` has the things two birds do together: picnics, snuggling, duets and photos.
- `v20/hunt.js` is hide and seek.
- `v20/lands.js` keeps the far islands' stamps, hidden charms and rides (`paths.js` bends the rides). Each island has its own file, like `frost.js`. `tales.js` has the stories, where a rare thing from one place opens something in another.
- `v20/tricks.js` is the flying tricks on the Flap button.
- `v20/pics.js` makes the little pictures in lists, from the real models.
- `v20/drawn.js` builds nest rooms from a design. `node tools/room.mjs design.json` locks a design into `rooms/` and prints the code that opens it. New rooms need only a push, not a new version. Designs themselves stay out of this repository.
- `v20/net.js` is multiplayer. Everyone with the same flock code shares an encrypted channel over two free public MQTT relays (EMQX and HiveMQ), and phones switch to a direct WebRTC link when they can.
- The code lives in a folder named after its version. When publishing, rename that folder to the next number (`v21`), change it in `index.html` (`VERSION` and the two paths), in `inviteUrl` in `main.js` and here, and write the number in `version.txt`. Old pages see the new number and update themselves. Check in the Actions tab that the newest commit was the one deployed: two pushes close together can make GitHub skip the second. The `js` folder only catches phones that still hold a page from before version 5. Keep existing item ids, tree positions and save fields unchanged, because saved games depend on them.
- Progress is saved in each phone's browser.

To run it locally: `python3 -m http.server`, then open http://localhost:8000.

3D engine: [three.js](https://threejs.org) (MIT licence, in `vendor/`).
