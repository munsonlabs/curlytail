# kit/src/widgets

Each widget is a JSON file, as a studio would publish it; `index.ts` lists them in order, the first whose `match` holds
drawing a story. `article-card.json` is a Card, tapped to open the story, its section, Breaking and Subscribers labels in
the header and its time and Save button in the footer, without its summary when narrow; `pull-quote.json` a quote and who
said it, its title larger by its own `vars`; `briefing.json` a Card listing up to five items with a Repeat.
