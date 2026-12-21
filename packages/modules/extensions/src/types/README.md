# extensions/src/types

The module's types, so it imports no host and no other module:

- an extension on a library's list (`KeptExtension`, a kept copy, or `DevLink`);
- what a kept copy says of itself (`KeptManifest`), and what's sent to keep (`SentBundle`);
- the `extensions` service;
- the little it reads of the server's module store (`ExtensionsStore`).
