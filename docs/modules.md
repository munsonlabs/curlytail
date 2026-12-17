# Modules

Written by `node buildtools/checks/modules.ts --write`: what each package uses and provides.

| Package               | Uses                                     | Provides              |
| --------------------- | ---------------------------------------- | --------------------- |
| @curlytail/ai         | —                                        | —                     |
| @curlytail/builds     | —                                        | app, builds           |
| @curlytail/extensions | —                                        | extensions            |
| @curlytail/inspector  | ai (nothing provides it yet), fieldHints | fieldHints            |
| @curlytail/layouts    | releases                                 | layouts               |
| @curlytail/releases   | builds, extensions, webviews             | releases              |
| @curlytail/studio     | app, extensions, releases                | —                     |
| @curlytail/webviews   | extensions, releases                     | webviewPage, webviews |
