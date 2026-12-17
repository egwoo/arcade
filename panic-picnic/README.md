# Panic Picnic!

[Play on your phone](https://egwoo.github.io/arcade/panic-picnic/) · [Back to the arcade](https://egwoo.github.io/arcade/)

For a quick first match, lay the phone flat in portrait and sit at opposite ends. Choose **Practice → Pie Fight → 2 Players**. Both players tap **Tap when ready**. When your side says **HIT!**, tap anywhere on your half to send the pie back. Each volley gets faster. First to three wins.

- **1 Player** gives you three hearts. Survive the shuffle as it speeds up. A boss arrives every sixth round and can restore one lost heart.
- **2 Players** is a race to five points. You get the same challenges on both halves of the screen, with shared rounds like Pie Fight and Last Bite mixed in. Both players can choose Rematch to keep the series going.
- **Practice** lets you pick any of the 22 challenges for a short duel. You can also try the 18 microgames and two bosses alone. Collect a star for each one you clear.

Turn the phone sideways for side-by-side play. The speaker button controls music and effects separately. The browser saves your best score, stars and settings locally. Once the game has finished loading online and saved its offline copy, you can open the game link directly without a connection.

## Development

The game uses Canvas 2D and Web Audio. There is no build step. Open `index.html` locally to play, or use the HTTPS release to check offline behavior. The bundled Titan One, Lilita One and Fredoka fonts have their licenses in `fonts/`.

From the arcade root, run the tests with a recent version of Node.js.

```sh
node --test panic-picnic/test/rounds.test.cjs
```

The tests exercise the game scripts with simulated input. Also check on a touchscreen that two simultaneous ready taps work, opposite swipes register independently, and rotating during a match pauses play.

For releases that change game assets, bump the version query on all seven script tags and the service worker registration together in `index.html`. Keep the asset list in `offline.js` in sync. The worker caches only this game.
