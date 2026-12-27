# Featherwick

A multiplayer 3D bird simulator that runs in a phone browser. No accounts and no build step: these files are the whole game.

Play: https://joshfranciscodes.github.io/bird-simulator/

- `v59/data.js` has the bird species, food, stones, jobs, hats, dances and townsfolk. Start here to change or add things.
- `v59/world.js` builds the home island, `v59/isles.js` everything around it (islands, landmarks, treasure spots), `v59/projects.js` the town hall projects, and `v59/nestart.js` the nests. `v59/bird.js` builds and animates the birds.
- `v59/main.js` is the game itself: flying, nests, jobs and panels.
- `v59/more.js` lists the fish, critters, shells, crops, recipes, rooms and friendship rewards. `v59/rooms.js` builds the insides of buildings, `v59/play.js` runs everything you can do (fishing, collecting, weaving, gardening, town projects, friendships), and `v59/games.js` has the mini-games.
- `v59/look.js` is how everything looks: light, land, sea, sky, clouds, wind and lit windows. `v59/meadow.js` grows grass and flowers around you in Hawaiʻi. The colors of the day are `SKY` in `world.js`.
- Chicks wear the same hats, clothes and lei as their parents: each one keeps `hat`, `dye`, `top`, `lei` and `feet` in `S.fam`, and the page is `familyPanel` in `main.js`.
- `v59/shoes.js` is the shoes: the list, how each kind is built, the make-your-own code and the daily fresh drop. All brands and designs are made up for this game, keep it that way. `kicks.js` is Fresh Feet, the store at Ala Manu, and `kicklook.js` what it looks like. A pair is `feet` in a bird's style or in a chick, and what you own is `S.hi.shoes`.
- `v59/placed.js` is everything birds put down in the world, and `v59/kin.js` is grown-up chicks coming to visit.
- `v59/dates.js` has the things two birds do together: picnics, snuggling, duets and photos.
- `v59/rollers.js` is roller skates for birds and babies: the pairs and how they go over feet or under shoes. The riding is in `skate.js`.
- `v59/skate.js` is skateboarding and roller skating: riding, tricks, combos, runs, Ollie's goals and boards, and what friends see. `v59/park.js` is the shape and the look of Turnstone Skatepark (one height function for riding and drawing), and `v59/duel.js` is the game of B, I, R, D for two.
- `v59/beach.js` is lying on the beach, on a towel or in the sand.
- `v59/kitchen.js` is cooking at the Hungry Nēnē in Kāneʻohe: the shift, the button and friends. `cook.js` has the ingredients, dishes, kitchens and rules (plain data, no page needed, so it can be tried in Node), `cooklook.js` what it all looks like.
- `v59/wonders.js` is what the two made-up birds can do: flowers where the Fernwhistle lands, the Cinderwake's blink, and their moods. Their names and colors are in `data.js`.
- `v59/dances.js` is the dances you learn by doing something: what teaches which, and their page in the journal. The list is `DANCES` in `data.js`, the moves are in `Bird.pose`.
- `v59/hunt.js` is hide and seek.
- `v59/dj.js` is the DJ stage at Ala Manu: the sets, the decks under your thumbs and what friends hear. `djdata.js` has the records, moods and requests, `djsynth.js` makes the songs from notes (all written for this game, and it runs in Node too), `djmix.js` plays them on two decks, and `djlook.js` is the stage and the crowd.
- `v59/lands.js` keeps the far islands' stamps, hidden charms and rides (`paths.js` bends the rides). Each island has its own file, like `frost.js`, `jungle.js`, `mesa.js`, `sea.js` (the wreck and Marina's Rock), `islets.js` (the eight little islands) and `sky.js` (the Cloud Garden), and `hockey.js` (the ice hockey rink and matches). `tales.js` has the stories, where a rare thing from one place opens something in another.
- Hawaiʻi is a second sea, far to the east, reached by albatross. `v59/hiland.js` is the shape of the land, `hidata.js` its birds, neighbors, places and recipes, `hawaii.js` builds what you see and `hirooms.js` the insides. `aloha.js` is the flight over, and hands everything else to its parts: `store.js` (Plumaria, the clothes store you can shop and work at, with `care.js` for spacing, folding and steaming, and `boutique.js` for how it looks inside), `hijobs.js` and `hiwork.js` (the island jobs), `tagging.js` (tagging whales and dolphins from the research boat, with `tagfilm.js` for the film from the tag, `whales.js` for how they look and `tagdata.js` for who they are and what we know about them), `pals.js` (what friends on the same wave can do to each other), `surf.js` (surfing, with the wave itself in `swell.js`), `waves.js` (the sled race), `extra.js` with `runway.js`, `clinic.js`, `safari.js` and `nursery.js` (the runway tower, the Feather Clinic, the photo ride, which also runs on the home island, and the chick nursery east of the Grand Oak), `hiplay.js` (kōnane, ʻukulele, the food court), `sights.js` (things you find by being somewhere, and the lei races), `towers.js` and `homes.js` (the towers of Waikīkī and living in them: rent, elevator, parties, the pool, the zip line, with `wash.js` for window washing and `cozy.js` for the furniture, wallpaper and floors), and `kapa.js` with `kapatales.js` (the Blank Kapa story). `wear.js` has the clothes, lei and prints. The old stories in it are real and are retold briefly; what is made up for the game says so.
- `v59/tricks.js` is the flying tricks on the Flap button.
- `v59/pics.js` makes the little pictures in lists, from the real models.
- `v59/drawn.js` builds nest rooms from a design. `node tools/room.mjs design.json` locks a design into `rooms/` and prints the code that opens it. New rooms need only a push, not a new version. Designs themselves stay out of this repository.
- `v59/net.js` is multiplayer. Everyone with the same flock code shares an encrypted channel over two free public MQTT relays (EMQX and HiveMQ), and phones switch to a direct WebRTC link when they can.
- The code lives in a folder named after its version. When publishing, rename that folder to the next number (`v36`), change it in `index.html` (`VERSION` and the two paths), in `inviteUrl` in `main.js` and here, and write the number in `version.txt`. Old pages see the new number and update themselves. Check in the Actions tab that the newest commit was the one deployed: two pushes close together can make GitHub skip the second. The `js` folder only catches phones that still hold a page from before version 5. Keep existing item ids, tree positions and save fields unchanged, because saved games depend on them.
- Progress is saved in each phone's browser.

To run it locally: `python3 -m http.server`, then open http://localhost:8000.

3D engine: [three.js](https://threejs.org) (MIT licence, in `vendor/`).
