import { useQuery } from '@tanstack/react-query'
import { fetchDemoRoutes } from './api/client'
import type { RouteOption } from './types/route'

function RouteCard({ route }: { route: RouteOption }) {
  const accessible = route.type === 'ACCESSIBLE'

  return (
    <article className={`route-card ${accessible ? 'recommended' : ''} ${!route.available ? 'blocked' : ''}`}>
      <div className="route-heading">
        <div>
          <span className="eyebrow">{accessible ? '♿ 무장애 추천' : '일반 경로'}</span>
          <h3>{route.durationMinutes}분</h3>
        </div>
        <span className={`status ${route.available ? 'safe' : 'danger'}`}>
          {route.available ? '이용 가능' : '이용 불가'}
        </span>
      </div>
      <p>{(route.distanceMeters / 1000).toFixed(1)}km · {route.segments.length}개 이동 구간</p>
      {route.warnings.map((warning) => <div className="warning" key={warning}>⚠ {warning}</div>)}
      <button type="button" disabled={!route.available}>
        {route.available ? '이 경로로 이동' : '대체 경로 확인'}
      </button>
    </article>
  )
}

export default function App() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['demo-routes'],
    queryFn: fetchDemoRoutes,
    retry: 1,
  })

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="/">Way<span>Able</span></a>
        <span className="service-badge">교통약자 이동 지원</span>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">ACCESSIBLE JOURNEY</span>
          <h1>갈 수 있는 곳까지,<br />갈 수 있는 길로.</h1>
          <p>목적지의 접근성과 이동 경로의 엘리베이터 상태를 함께 확인하세요.</p>
        </div>

        <form className="search-panel" onSubmit={(event) => event.preventDefault()}>
          <label>
            출발지
            <input defaultValue="명지전문대학" aria-label="출발지" />
          </label>
          <span className="connector" aria-hidden="true">↓</span>
          <label>
            목적지
            <input defaultValue="종로3가" aria-label="목적지" />
          </label>
          <button type="submit" onClick={() => refetch()}>무장애 경로 찾기</button>
        </form>
      </section>

      <section className="results" aria-live="polite">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ROUTE COMPARISON</span>
            <h2>이동 가능한 경로를 확인하세요</h2>
          </div>
          {data && <small>{data.dataMode} 데이터 · {new Date(data.dataUpdatedAt).toLocaleString('ko-KR')} 갱신</small>}
        </div>

        {isLoading && <div className="message">경로와 엘리베이터 상태를 확인하고 있습니다…</div>}
        {isError && <div className="message error">백엔드에 연결할 수 없습니다. Docker 또는 개발 서버를 확인해 주세요.</div>}
        <div className="route-grid">
          {data?.routes.map((route) => <RouteCard route={route} key={route.id} />)}
        </div>
      </section>
    </main>
  )
}

