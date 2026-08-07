(function attachApiClient(window) {
  'use strict'

  class ApiError extends Error {
    constructor(message, status = 0) {
      super(message)
      this.name = 'ApiError'
      this.status = status
    }
  }

  async function request(path, options = {}) {
    const {
      timeoutMs = 15000,
      responseType = 'json',
      fallbackMessage = '요청을 처리하지 못했습니다.',
      statusMessages = {},
      ...fetchOptions
    } = options
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await window.fetch(path, { ...fetchOptions, signal: controller.signal })
      if (response.redirected) throw new ApiError('로그인이 만료되었습니다. 다시 로그인해 주세요.', 401)
      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new ApiError(body.message || statusMessages[response.status] || fallbackMessage, response.status)
      }
      if (responseType === 'blob') return response.blob()
      if (response.status === 204) return null
      return response.json()
    } catch (error) {
      if (error instanceof ApiError) throw error
      if (error.name === 'AbortError') throw new ApiError('요청 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.')
      throw new ApiError('서버에 연결할 수 없습니다. 네트워크 상태를 확인해 주세요.')
    } finally {
      window.clearTimeout(timeout)
    }
  }

  window.apiClient = Object.freeze({
    ApiError,
    getJson: (path, options) => request(path, options),
    putJson: (path, body, options = {}) => request(path, {
      ...options,
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      body: typeof body === 'string' ? body : JSON.stringify(body)
    }),
    postForm: (path, body, options = {}) => request(path, { ...options, method: 'POST', body }),
    getBlob: (path, options = {}) => request(path, { ...options, responseType: 'blob' })
  })
})(window)
