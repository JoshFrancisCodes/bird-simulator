# Featherwick

A multiplayer 3D bird simulator that runs in a phone browser. No accounts and no build step: these files are the whole game.

Play: https://joshfranciscodes.github.io/bird-simulator/

- `v54/data.js` has the bird species, food, stones, jobs, hats, dances and townsfolk. Start here to change or add things.
- `v54/world.js` builds the home island, `v54/isles.js` everything around it (islands, landmarks, treasure spots), `v54/projects.js` the town hall projects, and `v54/nestart.js` the nests. `v54/bird.js` builds and animates the birds.
- `v54/main.js` is the game itself: flying, nests, jobs and panels.
- `v54/more.js` lists the fish, critters, shells, crops, recipes, rooms and friendship rewards. `v54/rooms.js` builds the insides of buildings, `v54/play.js` runs everything you can do (fishing, collecting, weaving, gardening, town projects, friendships), and `v54/games.js` has the mini-games.
- `v54/look.js` is how everything looks: light, land, sea, sky, clouds, wind and lit windows. `v54/meadow.js` grows grass and flowers around you in Hawaiʻi. The colors of the day are `SKY` in `world.js`.
- `v54/placed.js` is everything birds put down in the world, and `v54/kin.js` is grown-up chicks coming to visit.
- `v54/dates.js` has the things two birds do together: picnics, snuggling, duets and photos.
- `v54/beach.js` is lying on the beach, on a towel or in the sand.
- `v54/kitchen.js` is cooking at the Hungry Nēnē in Kāneʻohe: the shift, the button and friends. `cook.js` has the ingredients, dishes, kitchens and rules (plain data, no page needed, so it can be tried in Node), `cooklook.js` what it all looks like.
- `v54/wonders.js` is what the two made-up birds can do: flowers where the Fernwhistle lands, the Cinderwake's blink, and their moods. Their names and colors are in `data.js`.
- `v54/dances.js` is the dances you learn by doing something: what teaches which, and their page in the journal. The list is `DANCES` in `data.js`, the moves are in `Bird.pose`.
- `v54/hunt.js` is hide and seek.
- `v54/lands.js` keeps the far islands' stamps, hidden charms and rides (`paths.js` bends the rides). Each island has its own file, like `frost.js`, `jungle.js`, `mesa.js`, `sea.js` (the wreck and Marina's Rock), `islets.js` (the eight little islands) and `sky.js` (the Cloud Garden), and `hockey.js` (the ice hockey rink and matches). `tales.js` has the stories, where a rare thing from one place opens something in another.
- Hawaiʻi is a second sea, far to the east, reached by albatross. `v54/hiland.js` is the shape of the land, `hidata.js` its birds, neighbors, places and recipes, `hawaii.js` builds what you see and `hirooms.js` the insides. `aloha.js` is the flight over, and hands everything else to its parts: `store.js` (Plumaria, the clothes store you can shop and work at, with `care.js` for spacing, folding and steaming, and `boutique.js` for how it looks inside), `hijobs.js` and `hiwork.js` (the island jobs), `tagging.js` (tagging whales and dolphins from the research boat, with `tagfilm.js` for the film from the tag, `whales.js` for how they look and `tagdata.js` for who they are and what we know about them), `pals.js` (what friends on the same wave can do to each other), `surf.js` (surfing, with the wave itself in `swell.js`), `waves.js` (the sled race), `extra.js` with `runway.js`, `clinic.js`, `safari.js` and `nursery.js` (the runway tower, the Feather Clinic, the photo ride, which also runs on the home island, and the chick nursery east of the Grand Oak), `hiplay.js` (kōnane, ʻukulele, the food court), `sights.js` (things you find by being somewhere, and the lei races), `towers.js` and `homes.js` (the towers of Waikīkī and living in them: rent, elevator, parties, the pool, the zip line, with `wash.js` for window washing and `cozy.js` for the furniture, wallpaper and floors), and `kapa.js` with `kapatales.js` (the Blank Kapa story). `wear.js` has the clothes, lei and prints. The old stories in it are real and are retold briefly; what is made up for the game says so.
- `v54/tricks.js` is the flying tricks on the Flap button.
- `v54/pics.js` makes the little pictures in lists, from the real models.
- `v54/drawn.js` builds nest rooms from a design. `node tools/room.mjs design.json` locks a design into `rooms/` and prints the code that opens it. New rooms need only a push, not a new version. Designs themselves stay out of this repository.
- `v54/net.js` is multiplayer. Everyone with the same flock code shares an encrypted channel over two free public MQTT relays (EMQX and HiveMQ), and phones switch to a direct WebRTC link when they can.
- The code lives in a folder named after its version. When publishing, rename that folder to the next number (`v36`), change it in `index.html` (`VERSION` and the two paths), in `inviteUrl` in `main.js` and here, and write the number in `version.txt`. Old pages see the new number and update themselves. Check in the Actions tab that the newest commit was the one deployed: two pushes close together can make GitHub skip the second. The `js` folder only catches phones that still hold a page from before version 5. Keep existing item ids, tree positions and save fields unchanged, because saved games depend on them.
- Progress is saved in each phone's browser.

To run it locally: `python3 -m http.server`, then open http://localhost:8000.

3D engine: [three.js](https://threejs.org) (MIT licence, in `vendor/`).
