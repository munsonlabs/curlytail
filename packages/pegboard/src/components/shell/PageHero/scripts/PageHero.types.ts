export interface PageHeroProps {
  title?: string
  description?: string
  still?: boolean
  glide?: string
  loading?: boolean
  markless?: boolean
  ui?: { root?: string; mark?: string; title?: string; description?: string; below?: string }
}

export interface PageHeroSlots {
  mark?: () => unknown
  title?: () => unknown
  description?: () => unknown
  below?: () => unknown
}
