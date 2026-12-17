// A version as people read it: its first seven characters, as a commit's short hash is.
export const shortVersion = (version: string) => version.slice(0, 7)

// A build as people know it: its label (its tag, `5.20.0`) with its short version beside it, or the short version alone.
export const versionName = (version: string, label?: string) => (label ? `${label} (${shortVersion(version)})` : shortVersion(version))
