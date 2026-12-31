# Modules

Written by `node buildtools/checks/modules.ts --write`: what each package uses and provides.

| Package               | Uses                                                     | Provides              |
| --------------------- | -------------------------------------------------------- | --------------------- |
| @curlytail/ai         | builds, extensions, layouts, releases, sharing, webviews | ai                    |
| @curlytail/builds     | sharing                                                  | app, builds           |
| @curlytail/editor     | fonts, images                                            | —                     |
| @curlytail/extensions | —                                                        | extensions            |
| @curlytail/inspector  | ai, fieldHints                                           | blockDrop, fieldHints |
| @curlytail/layouts    | releases                                                 | layouts               |
| @curlytail/releases   | builds, extensions, webviews                             | releases              |
| @curlytail/server     | —                                                        | sharing               |
| @curlytail/studio     | app                                                      | fonts, images         |
| @curlytail/webviews   | app, blockDrop, extensions, releases                     | webviewPage, webviews |
