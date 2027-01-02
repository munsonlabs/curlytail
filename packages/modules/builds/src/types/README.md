# builds/src/types

The module's shared types, by what they're for:

- an install: `AppJson`, `StudioEntry`, `StudioEntryWebview`, `PreviewFor`, and `OrProblem`, what was asked for or why there's none;
- a library's apps: `LibraryApp`, `LibraryApps`, `InstalledApp`;
- the server part's options, store, routes and `builds` service: `BuildsServerOptions`, `BuildsService`, `Running`;
- the studio part's apps and `app` service: `LoadedEntry`, `LoadedApp`, `NodeApp`, `BuildsAppService`, `FollowInstalls`;
- a check before a deploy: `InstallCheck`, `InstallChecked`, `InstallCheckFound`;
- the plugin's options: `CurlytailOptions`.
