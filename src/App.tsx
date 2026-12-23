import { useEffect, useState } from 'react'
import { lessonBySlug } from './content/catalog'
import { Home } from './ui/Home'
import { ContributePage, ReviewersPage } from './ui/InfoPages'
import { Link } from './ui/Link'
import { OpenLessonPage } from './ui/OpenLesson'
import { ReviewPage } from './ui/ReviewPage'
import { usePath } from './ui/router'
import { ScenePage } from './ui/ScenePage'
import { Search } from './ui/Search'
import { Sidebar } from './ui/Sidebar'
import { TopBar } from './ui/TopBar'

export function App() {
  const path = usePath(),
    [, page, slug = ''] = path.split('/'),
    lesson = lessonBySlug.get(slug),
    [searching, setSearching] = useState(false),
    [menu, setMenu] = useState(false),
    inCourse = page === 'scene' && !!lesson

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).matches('input:not([type=range]), textarea')
      if ((e.key === '/' && !typing) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault()
        setSearching(true)
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    const name = lesson?.title ?? { contribute: 'Build a lesson', reviewers: 'How lessons get checked' }[page]
    document.title = name ? `${name} | Open Bio` : 'Open Bio: biology in one continuous zoom'
  }, [lesson, page])

  let body = (
    <main className="page">
      <h1>This page does not exist</h1>
      <p>
        The link may be old. <Link href="/">See all lessons</Link>
      </p>
    </main>
  )
  if (!page) body = <Home />
  else if (page === 'contribute') body = <ContributePage />
  else if (page === 'reviewers') body = <ReviewersPage />
  else if (page === 'scene' && lesson?.ready) {
    const at = Number(new URLSearchParams(location.search).get('at') ?? 0)
    body = <ScenePage key={slug + at} lesson={lesson} start={lesson.scene.stops[at] ?? 0} />
  } else if (page === 'scene' && lesson && !lesson.ready) body = <OpenLessonPage key={slug} lesson={lesson} />
  else if (page === 'review' && lesson?.ready) body = <ReviewPage key={slug} lesson={lesson} />

  return (
    <div className={`app${inCourse ? ' course' : ''}`}>
      <TopBar onSearch={() => setSearching(true)} onMenu={inCourse ? () => setMenu(!menu) : undefined} />
      {inCourse && <Sidebar current={slug} open={menu} onClose={() => setMenu(false)} />}
      {body}
      {searching && <Search onClose={() => setSearching(false)} />}
    </div>
  )
}
