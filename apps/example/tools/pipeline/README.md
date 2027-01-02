# example/tools/pipeline

What the app's pipeline and its deploy repo would do with a build, for this example, deploying nowhere. Node runs them
as they are, so their imports name `.ts`. What they import of Curlytail is built first (the `pipeline` task's
`dependsOn`).

| File              | What it is                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `pipeline.ts`     | `npx vp run pipeline` (`npm run pipeline:example` from the root): the pipeline's steps        |
| `steps.ts`        | `pipeline({ built, out, version, environments, headers, build })`: each step                  |
| `environments.ts` | `environmentsFrom(env)`, the environments and their studios, and `versionOf(folder)`          |
| `activate.ts`     | The check before an environment switches to a version already uploaded, or back to one        |
| `switching.ts`    | `checkBeforeSwitching({ install, studio, block, forcedBecause })`, what `activate.ts` runs    |
| `checkInWords.ts` | `checkInWords(found, against)`: what `checkInstall` checked and found wrong, each a line      |
| `ci/`             | For reference only, never run here: the pipeline as GitHub Actions and as Bitbucket Pipelines |

**`pipeline.ts`** says each step as it goes, and stops with what's wrong.

**`steps.ts`** runs the steps in order, and answers the problems that stopped it:

1. **build** the app once, labelled with its version (`APP_LABEL`);
2. **pack** its `dist/` and `version.txt`;
3. **check** it against each environment's studio (`checkInstall`);
4. **deploy** a copy for each, `deploy/<environment>/<version>/`, its `app.json` naming that environment's studio
   (`nameStudio`).

**`environments.ts`.** `environmentsFrom(env)` reads `ENVIRONMENTS` (`staging production`), each with its
`CURLYTAIL_STUDIO_<ENVIRONMENT>`. `versionOf(folder)` is its commit's tag, else the last tag with `-dev` after it,
else the commit.

**`activate.ts`** runs as `CURLYTAIL_STUDIO=<studio> node tools/pipeline/activate.ts <install's address>`.

**`switching.ts`** asks about the install where it's served (`checkInstall`'s `from`). It only warns, so a rollback in
a hurry is never held up. `CURLYTAIL_CHECK=block` makes it stop instead, and `CURLYTAIL_DEPLOY_FORCE="<why>"` lets a
block through, printing why.

In a real pipeline the deploy is an upload of `deploy/<environment>/<version>/`, and the switch is the deploy repo's.
The studio's login comes from the environment: `CURLYTAIL_OIDC_ISSUER`, `CURLYTAIL_CLIENT_ID`,
`CURLYTAIL_CLIENT_SECRET` and `CURLYTAIL_OIDC_AUDIENCE`, or `CURLYTAIL_TOKEN`, set as the CI service's secrets.

`test/pipeline.spec.ts` runs them against studios and sites on this machine.

**`ci/`** runs the same steps as a CI service would: build once on a push to `main` or a tag, then a job for each
environment, production only once someone approves it. Each uploads its copy, runs the check before switching, and
switches. The upload and the switch are the host's own, so theirs are stand-ins (`aws s3 sync`, `scripts/switch.sh`).
