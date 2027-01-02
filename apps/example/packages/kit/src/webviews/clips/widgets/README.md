# kit/src/webviews/clips/widgets

The clips' parts, as JSON: what a new library's clips start with. Each is a `ClipArea` with fixed colours, white on a
dark ground. The page makes that ground clear, so the clip shows through.

| File                   | What it draws                                                             |
| ---------------------- | ------------------------------------------------------------------------- |
| `clip-rail.json`       | Down the right: like and its count, comments, save and share              |
| `clip-info.json`       | At the foot: who made it with Follow, what it is, and what plays under it |
| `clip-above-info.json` | An empty `ClipArea` over the info, for an editor to fill                  |
| `clip-extra.json`      | In the top corner: its section, and the switch for the clips' sound       |
