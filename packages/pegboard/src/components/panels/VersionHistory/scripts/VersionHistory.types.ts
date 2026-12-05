export interface SavedVersion {
  id: string | number
  at: string | number | Date
  updatedAt?: string | number | Date
  label?: string
  author?: string
  detail?: string
}

/** Classes for `VersionHistory`'s parts, by their `data-slot`s. */
export interface VersionHistoryUi {
  root?: string
  body?: string
  list?: string
  item?: string
  row?: string
  title?: string
  name?: string
  byline?: string
  current?: string
  picked?: string
  pickedTitle?: string
  pickedBody?: string
  pickedActions?: string
}

export interface VersionHistoryProps<Version extends SavedVersion = SavedVersion> {
  versions: Version[]
  current?: string | number
  currentLabel?: string
  variant?: 'card' | 'plain'
  restoreLabel?: string
  restoring?: boolean
  restoreDisabled?: boolean
  loading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  label?: string
  ui?: VersionHistoryUi
}
