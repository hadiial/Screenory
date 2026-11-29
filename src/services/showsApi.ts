import type { Show } from '../types/show'

const TVMAZE_API_BASE_URL = 'https://api.tvmaze.com'

export class ShowsApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ShowsApiError'
    this.status = status
  }
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response

  try {
    response = await fetch(url, {
      signal,
      headers: {
        Accept: 'application/json',
      },
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }

    throw new ShowsApiError(
      'Gagal terhubung ke TVMaze API. Periksa koneksi internet Anda.',
    )
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new ShowsApiError('Data tayangan tidak ditemukan.', 404)
    }

    throw new ShowsApiError(
      `Gagal memuat data dari TVMaze API (HTTP ${response.status}).`,
      response.status,
    )
  }

  try {
    return (await response.json()) as T
  } catch {
    throw new ShowsApiError('Format respons dari TVMaze API tidak valid.', response.status)
  }
}

export interface FetchShowsOptions {
  page?: number
  signal?: AbortSignal
}

export async function fetchShows(options: FetchShowsOptions = {}): Promise<Show[]> {
  const { page, signal } = options
  const url =
    page !== undefined
      ? `${TVMAZE_API_BASE_URL}/shows?page=${encodeURIComponent(String(page))}`
      : `${TVMAZE_API_BASE_URL}/shows`

  const data = await fetchJson<Show[]>(url, signal)
  return Array.isArray(data) ? data : []
}

export async function fetchShowById(
  id: number | string,
  signal?: AbortSignal,
): Promise<Show> {
  const numericId = Number(id)

  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new ShowsApiError('ID tayangan tidak valid.', 400)
  }

  const url = `${TVMAZE_API_BASE_URL}/shows/${numericId}`
  return fetchJson<Show>(url, signal)
}
