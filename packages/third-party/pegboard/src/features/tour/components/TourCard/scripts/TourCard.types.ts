import type { GuidedTour } from '../../../../../types/tour'

export interface TourCardProps {
  tour: GuidedTour
  finishLabel?: string
  ui?: { root?: string; head?: string; title?: string; body?: string; tips?: string; progress?: string; foot?: string }
}
