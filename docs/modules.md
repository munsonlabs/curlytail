# Modules

Written by `node buildtools/checks/modules.ts --write`: what each package uses and provides.

| Package              | Uses                                                | Provides    |
| -------------------- | --------------------------------------------------- | ----------- |
| @curlytail/builds    | —                                                   | app, builds |
| @curlytail/inspector | ai (nothing provides it yet), fieldHints            | fieldHints  |
| @curlytail/layouts   | releases                                            | layouts     |
| @curlytail/releases  | builds, extensions (nothing provides it yet)        | releases    |
| @curlytail/studio    | app, extensions (nothing provides it yet), releases | —           |
