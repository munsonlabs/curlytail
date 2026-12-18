# sdk/src

`index.ts` is the main entry, empty until its tickets; each folder is an entry of its own, with its own README.

| Folder     | What it holds                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| `api/`     | The `./api` entry: the server's paths and routes as data, and what server and client share            |
| `server/`  | The `./server` entry: what a route answers a request with                                             |
| `client/`  | The `./client` entry: a studio's server as plain functions                                            |
| `types/`   | What the server's routes answer with, the shapes server and client share, exported by `./api`         |
| `login/`   | The `./login` entry: what a script sends a locked server, from its environment                        |
| `checks/`  | The `./checks` entry: a kit described, a widget's problems and icons said                             |
| `command/` | The `./command` entry and the `curlytail` command: a kit described, widget files checked and migrated |
