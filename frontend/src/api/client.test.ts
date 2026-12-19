import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, get, NETWORK_ERROR, post, put, setUnauthorizedHandler } from './client'

const fetchMock = vi.fn<typeof fetch>()
const onUnauthorized = vi.fn()

function respond(status: number, body?: unknown) {
  fetchMock.mockResolvedValueOnce(new Response(body === undefined ? null : JSON.stringify(body), { status }))
}

function respondWithToken(token: string) {
  respond(200, { headerName: 'X-CSRF-TOKEN', parameterName: '_csrf', token })
}

beforeEach(() => {
  fetchMock.mockReset()
  onUnauthorized.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  setUnauthorizedHandler(onUnauthorized)
})

describe('API client', () => {
  it('sends a fresh CSRF token with every POST request', async () => {
    respondWithToken('first')
    respond(200, { id: 1 })
    respondWithToken('second')
    respond(204)

    await expect(post('/requests', { subject: 'Subject' })).resolves.toEqual({ id: 1 })
    await expect(post('/auth/logout')).resolves.toBeUndefined()

    const [, firstPost, , secondPost] = fetchMock.mock.calls.map(([, init]) => init)
    expect(firstPost?.headers).toMatchObject({ 'X-CSRF-TOKEN': 'first' })
    expect(firstPost?.body).toBe('{"subject":"Subject"}')
    expect(secondPost?.headers).toMatchObject({ 'X-CSRF-TOKEN': 'second' })
  })

  it('sends PUT requests with a CSRF token', async () => {
    respondWithToken('token')
    respond(200, { id: 1, name: 'Finance' })

    await expect(put('/admin/departments/1', { name: 'Finance' })).resolves.toEqual({ id: 1, name: 'Finance' })

    const [url, init] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/admin/departments/1')
    expect(init).toMatchObject({
      method: 'PUT',
      headers: { 'X-CSRF-TOKEN': 'token' },
      body: '{"name":"Finance"}',
    })
  })

  it('reports the status and invalid fields of a failed request', async () => {
    respondWithToken('token')
    respond(400, { detail: 'Validation failed', errors: { comment: 'must not be blank' } })

    const error = await post('/staff/requests/1/reject', {}).catch((failure: unknown) => failure)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 400, invalidFields: ['comment'] })
  })

  it('reports an expired session but not a failed login', async () => {
    respond(401, {})
    await expect(get('/requests')).rejects.toMatchObject({ status: 401 })
    expect(onUnauthorized).toHaveBeenCalledOnce()

    respondWithToken('token')
    respond(401, {})
    await expect(post('/auth/login', {})).rejects.toMatchObject({ status: 401 })
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('reports an unreachable server', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))

    await expect(get('/services')).rejects.toMatchObject({ status: NETWORK_ERROR })
  })
})