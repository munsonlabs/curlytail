# releases/src/types

The module's types: a release (`Release`, its `look`, and `DescribedRelease` with its `changes`), what's sent to
publish (`PublishBody`), and the little it reads of the server's module store (`ReleasesStore`) and of the `builds` and
`extensions` services, so it imports no host and no other module.
