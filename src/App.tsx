import { lazy, Suspense } from 'react'
import { isMap } from './atlas/ui/route'
import { MapPage } from './atlas/ui/MapPage'
import { Landing } from './landing/Landing'
import { usePath } from './ui/router'

const Classic = lazy(() => import('./ui/Classic'))

export function App() {
  const path = usePath(),
    [, page, slug] = path.split('/')
  if (page === 'scene' || page === 'reviewers' || page === 'contribute')
    return (
      <Suspense>
        <Classic page={page} slug={slug} />
      </Suspense>
    )
  // an old link to the review starts at / too
  if (path === '/' && !location.search.includes('review')) return <Landing />
  // everything else is the map, also an address it does not know: it can still help
  return <MapPage path={isMap(path) ? path : '/missing'} />
}
