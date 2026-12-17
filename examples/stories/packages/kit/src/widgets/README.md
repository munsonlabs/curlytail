# kit/src/widgets

Each widget is a JSON file, as a studio would publish it; `index.ts` lists them in order, the first whose `match` holds
drawing a story. `article-card.json` is a Card, tapped to open the story, its section, Breaking and Subscribers labels in
the header and its time and Save button in the footer, without its summary when narrow; `pull-quote.json` the kit's Quote block, its words
larger by its own `vars`, written as it was published before Quote's `text` became `words`: it's never rewritten, and
every reader brings it up; `briefing.json` a Card listing up to five items with a Repeat, then its highlight, a story of its own drawn by a Widget block with the widget its data matches (a quote's, the pull quote).
