import type { CsrfToken } from '../types/api'

interface ProblemDetail {
  detail?: string
  errors?: Record<string, string>
}

export class ApiError extends Error {
  readonly status: number
  readonly invalidFields: string[]

  constructor(status: number, problem: ProblemDetail | null) {
    super(problem?.detail ?? `Request failed with status ${status}`)
    this.status = status
    this.invalidFields = Object.keys(problem?.errors ?? {})
  }
}

export const NETWORK_ERROR = 0
const LOGIN_PATH = '/auth/login'

let onUnauthorized = () => {}

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

export function get<T>(path: string): Promise<T> {
  return send<T>(path, { method: 'GET' })
}

export function post<T>(path: string, body?: unknown): Promise<T> {
  return sendWithCsrf<T>('POST', path, body)
}

export function put<T>(path: string, body: unknown): Promise<T> {
  return sendWithCsrf<T>('PUT', path, body)
}

// The backend replaces the CSRF token on login, logout and session expiry, so it is never cached.
async function sendWithCsrf<T>(method: 'POST' | 'PUT', path: string, body?: unknown): Promise<T> {
  const csrf = await get<CsrfToken>('/auth/csrf')
  return send<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json', [csrf.headerName]: csrf.token },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

async function send<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, init)
  } catch {
    throw new ApiError(NETWORK_ERROR, null)
  }

  if (!response.ok) {
    if (response.status === 401 && path !== LOGIN_PATH) {
      onUnauthorized()
    }
    const problem = (await response.json().catch(() => null)) as ProblemDetail | null
    throw new ApiError(response.status, problem)
  }

  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}