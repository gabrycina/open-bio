// The pages from before the map: the two long zooms and the text pages.
import { useEffect } from 'react'
import { lessonBySlug } from '../content/catalog'
import './classic.css'
import { ContributePage, ReviewersPage } from './InfoPages'
import { Link } from './Link'
import { ScenePage } from './ScenePage'

export default function Classic({ page, slug }: { page: string; slug?: string }) {
  const lesson = lessonBySlug.get(slug ?? ''),
    title = page === 'scene' ? lesson?.title : page === 'reviewers' ? 'How checking works' : 'Contribute'
  useEffect(() => {
    document.title = `${title ?? 'Not found'} | Open Bio`
  }, [title])
  return (
    <>
      <header className="topbar">
        <Link href="/" className="wordmark">
          Open Bio
        </Link>
        <nav>
          <Link href="/map">Open the map</Link>
        </nav>
      </header>
      {page === 'reviewers' ? (
        <ReviewersPage />
      ) : page === 'contribute' ? (
        <ContributePage />
      ) : lesson ? (
        <ScenePage key={slug} lesson={lesson} start={0} />
      ) : (
        <main className="page">
          <h1>This page is not here</h1>
          <p>
            Everything now lives on one map. <Link href="/map">Open it</Link>
          </p>
        </main>
      )}
    </>
  )
}
