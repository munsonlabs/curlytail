# sdk/src

Each folder is an entry of its own, with its own README. There's no main entry: each is imported by its path.

| Folder        | What it holds                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `api/`        | The `./api` entry: the server's paths and routes as data, and what server and client share                            |
| `server/`     | The `./server` entry: what a route answers a request with, and the services a module reaches by name                  |
| `client/`     | The `./client` entry: a studio's server as plain functions                                                            |
| `types/`      | What the server's routes answer with, the shapes server and client share, exported by `./api`                         |
| `login/`      | The `./login` entry: what a script sends a server behind its sign-in, from its environment                            |
| `checks/`     | The `./checks` entry: a kit described, a widget's problems and icons said                                             |
| `addresses/`  | The `./addresses` entry: website addresses in text, and hosts told private by how they're written                     |
| `oidc/`       | The `./oidc` entry: tokens from any standard OIDC provider; `./oidc/standin`, a provider for tests                    |
| `mcp/`        | The `./mcp` entry: an MCP server's answers to an agent, tools only, on stdio or over HTTP                             |
| `command/`    | The `curlytail` command, as `./command`: a kit described, widgets checked, libraries imported, backed up and restored |
| `extensions/` | The `./extensions` entry: a kit extension zipped for uploading, and one sent to be kept checked                       |
