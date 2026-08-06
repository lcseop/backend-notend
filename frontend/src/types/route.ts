export type RouteType = 'GENERAL' | 'ACCESSIBLE'

export interface RouteSegment {
  order: number
  mode: 'WALK' | 'SUBWAY'
  instruction: string
  station?: string
  elevatorStatus?: 'RUNNING' | 'STOPPED'
}

export interface RouteOption {
  id: string
  type: RouteType
  durationMinutes: number
  distanceMeters: number
  available: boolean
  warnings: string[]
  segments: RouteSegment[]
}

export interface RouteResponse {
  routes: RouteOption[]
  dataMode: string
  dataUpdatedAt: string
}

