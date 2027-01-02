# apps/example/tools

What runs and checks the example, none of it part of the app.

| File or folder | What it is                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------- |
| `dev.ts`       | `npm run dev:example`: every dev server, signed in through the example's sign-in, and the AI       |
| `pipeline/`    | `npm run pipeline:example`: build, pack, check and deploy, as a real pipeline would, and its tests |
| `bench/`       | `npm run bench:example`: how fast its widgets arrive and how much they move, on a slow phone       |
| `studio-api/`  | A template: a studio's API on one server, its data in S3, deployed from Bitbucket with previews    |
