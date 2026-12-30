export type ImportBatch = {
  id: number
  filename: string
  total_records: number
  valid_records: number
  duplicate_records: number
  invalid_records: number
  processing_status: 'processing' | 'completed' | 'failed'
  warnings: string[]
  errors: string[]
  uploaded_at: string
}
export type Overview = {
  total_imported: number
  valid_records: number
  duplicate_records: number
  total_establishments: number
  with_website: number
  without_website: number
  unverified: number
  opportunity_percentage: number
  data_quality: { with_phone: number; with_email: number; with_complete_address: number; with_social: number; with_category: number; insufficient_information: number }
}
export type CategoryStat = { category: string; total: number; with_website: number; without_website: number; unverified: number; opportunity_percentage: number; base_percentage: number }
export type LocationStat = { city: string; state: string; total: number; opportunities: number; with_website: number; unverified: number; opportunity_percentage: number; base_percentage: number }
export type Establishment = { id: number; name: string; category: string; phone: string; email: string; website: string; instagram: string; address: string; city: string; state: string; website_status: 'has_website' | 'no_website' | 'unverified'; website_status_display: string }
export type LeadActivity = { id: number; activity_type: string; description: string; created_at: string }
export type Lead = { id: number; establishment: Establishment; score: number; score_breakdown: Record<string, number>; commercial_status: string; commercial_status_display: string; notes: string; created_at: string; updated_at: string; activities: LeadActivity[] }
export type Page<T> = { count: number; next: string | null; previous: string | null; results: T[] }

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  let response: Response
  try { response = await fetch(`${API_BASE}${path}`, { ...options, headers }) } catch {
    throw new ApiError(0, 'Não foi possível conectar à API. Confira se o backend está ativo.')
  }
  if (response.status === 403) throw new ApiError(response.status, 'A API aceita conexões somente deste computador.')
  if (!response.ok) {
    let message = `A API respondeu com erro (${response.status}).`
    try {
      const data = await response.json() as Record<string, unknown>
      const first = Object.values(data)[0]
      if (typeof first === 'string') message = first
      else if (Array.isArray(first)) message = first.map(String).join(' ')
      else if (typeof data.detail === 'string') message = data.detail
    } catch { /* resposta sem JSON */ }
    throw new ApiError(response.status, message)
  }
  if (response.headers.get('content-type')?.includes('text/csv')) return response.blob() as Promise<T>
  return response.json() as Promise<T>
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) { super(message); this.name = 'ApiError'; this.status = status }
}

export const api = {
  overview: () => request<Overview>('/analytics/overview/'),
  categories: () => request<{ total_establishments: number; categories: CategoryStat[] }>('/analytics/categories/'),
  locations: () => request<{ total_establishments: number; locations: LocationStat[] }>('/analytics/locations/'),
  leads: (params: URLSearchParams) => request<Page<Lead>>(`/leads/?${params.toString()}`),
  lead: (id: number) => request<Lead>(`/leads/${id}/`),
  updateLead: (id: number, updates: { commercial_status: string; notes: string }) => request<Lead>(`/leads/${id}/`, { method: 'PATCH', body: JSON.stringify(updates) }),
  addActivity: (id: number, activity: { activity_type: string; description: string }) => request<LeadActivity>(`/leads/${id}/activities/`, { method: 'POST', body: JSON.stringify(activity) }),
  imports: (page = 1) => request<Page<ImportBatch>>(`/imports/?page=${page}`),
  upload: (file: File) => {
    const body = new FormData()
    body.append('file', file)
    return request<ImportBatch>('/imports/', { method: 'POST', body })
  },
  exportLeads: (params: URLSearchParams) => request<Blob>(`/leads/export/?${params.toString()}`),
}
