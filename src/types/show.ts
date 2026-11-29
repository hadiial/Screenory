export interface ShowSchedule {
  time: string
  days: string[]
}

export interface ShowRating {
  average: number | null
}

export interface ShowCountry {
  name: string
  code: string
  timezone: string
}

export interface ShowNetwork {
  id: number
  name: string
  country: ShowCountry | null
  officialSite: string | null
}

export interface ShowImage {
  medium: string
  original: string
}

export interface Show {
  id: number
  url: string
  name: string
  type: string
  language: string | null
  genres: string[]
  status: string
  runtime: number | null
  averageRuntime: number | null
  premiered: string | null
  ended: string | null
  officialSite: string | null
  schedule: ShowSchedule
  rating: ShowRating
  weight: number
  network: ShowNetwork | null
  webChannel: ShowNetwork | null
  image: ShowImage | null
  summary: string | null
  updated: number
}

export type WatchStatus = 'plan_to_watch' | 'watching' | 'completed' | 'dropped'

export interface WatchlistNote {
  showId: number
  showName: string
  posterUrl: string | null
  genres: string[]
  rating: number | null
  premiered: string | null
  status: WatchStatus
  note: string
  personalRating: number | null
  addedAt: string
  updatedAt: string
}

export type UpdateWatchlistNoteInput = Partial<
  Pick<WatchlistNote, 'status' | 'note' | 'personalRating'>
>

export type ShowSortBy =
  | 'rating_desc'
  | 'rating_asc'
  | 'name_asc'
  | 'name_desc'
  | 'premiered_desc'
  | 'premiered_asc'

export type ShowStatusFilter =
  | 'all'
  | 'Running'
  | 'Ended'
  | 'To Be Determined'
  | 'In Development'

export interface ShowFilters {
  search: string
  genre: string
  status: ShowStatusFilter
  minRating: number
  sortBy: ShowSortBy
}
