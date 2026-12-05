/**
 * A name as an id: lowercase, its accents dropped, anything that isn't a letter or a digit a single hyphen, none at
 * either end. `Café Menu!` is `cafe-menu`.
 */
export function slugify(name: string | null | undefined): string {
  return String(name ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
