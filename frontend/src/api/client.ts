import type { RouteResponse } from '../types/route'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export async function fetchDemoRoutes(): Promise<RouteResponse> {
  const response = await fetch(`${API_BASE_URL}/routes/demo`)

  if (!response.ok) {
    throw new Error('경로 정보를 불러오지 못했습니다.')
  }

  return response.json() as Promise<RouteResponse>
}

