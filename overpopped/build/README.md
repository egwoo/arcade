# Refreshing the movie list

Run these in an empty scratch folder, in order. The second one takes about an hour because Wikipedia limits how fast it can be read; it picks up where it left off if stopped.

1. `python3 1-films.py` lists well-known films from Wikidata, then `python3 1b-more-films.py` adds the English-language ones it has no box office for (there are many big ones).
2. `python3 2-wikipedia.py` reads each film's box office, cast, year and categories.
3. Put the actors used in `puzzles.js` in `stars.json` (a JSON list of names), then run `python3 3-wikidata.py` for a second opinion on casts and box office.
4. `python3 4-build.py ../movies.js 50` writes the list and prints 50 disagreements between the two sources. Hand corrections (live-action remakes, debatable genres, nicknames) live at the top of this script.
5. `node check.cjs 20` checks that every puzzle's examples obey its rule and lists movies that fit. Read the lists: a wrong rejection spoils the day.

To add puzzles, append to `DAILY` in `puzzles.js`. Don't reorder it, or shared links will point at the wrong day. Bump `?v=` in `index.html` after any change.
