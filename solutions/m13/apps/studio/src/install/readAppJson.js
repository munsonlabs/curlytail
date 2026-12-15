export const APP_JSON_FORMAT = 1

// What's published for an app is kept under its id, which the server takes only as letters, digits and dashes.
const APP_ID = /^[a-z0-9-]+$/

/**
 * An `app.json` (`json`, read at `address`) as this studio reads it: `{ appJson }`, or `{ problem }`, a sentence, for
 * one that isn't a build's manifest, names an id the server can't keep, or is a newer format than this studio knows.
 */
export function readAppJson(json, address) {
  if (typeof json?.id !== 'string' || typeof json.version !== 'string' || !Array.isArray(json.files))
    return { problem: `${address}/app.json isn't an app build's manifest ({ id, version, files }).` }
  if (!APP_ID.test(json.id)) return { problem: `${address}/app.json names its app "${json.id}": an id is letters, digits and dashes.` }
  const format = typeof json.format === 'number' ? json.format : 0
  if (format > APP_JSON_FORMAT)
    return { problem: `${address}/app.json is format ${format}, newer than this studio reads (${APP_JSON_FORMAT}): deploy the studio again.` }
  return { appJson: { format, id: json.id, name: typeof json.name === 'string' ? json.name : json.id, version: json.version, files: json.files } }
}
