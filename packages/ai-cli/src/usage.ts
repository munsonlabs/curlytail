export const USAGE = `Usage:
  curlytail-ai serve --origin https://studio.example.com [--studio https://studio.example.com --app <address>… [--on-this-machine]] [--port 4317] [--tunnel] [--ai claude|codex] [--model …]
      Runs the Curlytail AI on this machine, on your own Claude Code login, for a studio hosted elsewhere: paste the
      address and token it prints into the studio's Settings → AI. It listens on 127.0.0.1 only, wants its token on
      every request, and answers only the studio's pages (--origin). CURLYTAIL_AI_TOKEN keeps one token between runs,
      24 characters or more.
      Needs Node and a signed-in Claude Code; reading a site with pictures needs Playwright's Chromium.

      --studio builds whole libraries for that studio too (/api/ai/build there, or /api/build here), saving as whoever
      asked, else as this machine: a client of the studio's provider (CURLYTAIL_OIDC_ISSUER, CURLYTAIL_CLIENT_ID,
      CURLYTAIL_CLIENT_SECRET and CURLYTAIL_OIDC_AUDIENCE), or a token it has, CURLYTAIL_TOKEN. A build runs its app's
      code on this machine, so it loads only the apps named by --app, once for each: any editor of a library can change
      its app's address. A build reads only public feeds, unless --on-this-machine says the studio and its apps run
      here too, as dev servers; it never goes with --tunnel.

      --tunnel makes it reachable from the internet through a Cloudflare quick tunnel and prints that address: no
      account, a new address each run, cloudflared if it's installed, else Cloudflare's through npx. If the tunnel
      drops, it stops.

      --ai codex, or CURLYTAIL_AI=codex, answers with Codex on your ChatGPT login instead. --model, or
      CURLYTAIL_AI_MODEL, asks one model for every job.

  curlytail-ai mcp --app https://app.example.com/curlytail [--studio https://studio.example.com] [--allow-live]
      The kit of the app installed there, as an MCP server on stdio for Claude Code, Claude Desktop or an editor:
      describe_kit, list_samples, validate_widget and edit_widget, checked as the studio checks them. With --studio,
      its libraries too: list_libraries, list_drafts, save_draft, read_theme, save_theme, list_layouts, save_layout,
      add_image, preview_widget (a picture of a widget as drawn), publish (drafts, layouts and look together, on
      Preview), signed in as serve's builds are, and make_live with --allow-live. It asks no AI.

  curlytail-ai schema --app https://app.example.com/curlytail
      The edits the kit allows, as a JSON Schema.
  curlytail-ai edit <widget.json> <edits.json | -> --app https://app.example.com/curlytail
      Applies the edits (a JSON list, a file or stdin) and writes the widget back if it's still valid.

  curlytail-ai eval <feed address>… --app https://app.example.com/curlytail [--site example.com] [--cover kit] [--json] [--ai …] [--model …]
      Builds a library for each feed as "based on their site" would, with the kit of the app installed at --app and
      the model the AI's settings name, saves nothing, and scores it: its widgets, components and variants, how much
      of the feed it draws, how many tries; then a total, to compare one version of the AI's rules with another. One
      that fails is scored as failed and the rest still run. Each is a real build: minutes, and the model's time.
`
