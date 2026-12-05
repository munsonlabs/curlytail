export type AlignPlace = 'start' | 'center' | 'end' | 'stretch'

/** Where something sits, across and down: `stretch` fills that way. */
export interface Alignment {
  x: AlignPlace
  y: AlignPlace
}

export interface AlignGridProps {
  label?: string
  ui?: { root?: string; cell?: string; dot?: string }
}
