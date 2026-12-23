import { useEffect, useRef, useState } from 'react'
import { chapters, readyLessons, search } from '../content/catalog'
import { SearchIcon } from './icons'
import { go } from './router'
import { SizeBar } from './SizeBar'

const chapterTitle = new Map(chapters.map((c) => [c.id, c.title]))

/** Opens with / or Ctrl K. Results update as you type; arrows and Enter pick one. */
export function Search({ onClose }: { onClose(): void }) {
  const dialog = useRef<HTMLDialogElement>(null),
    list = useRef<HTMLUListElement>(null),
    [query, setQuery] = useState(''),
    [at, setAt] = useState(0),
    results = query.trim() ? search(query) : readyLessons
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: 'nearest' })
  }, [at])
  const pick = (i: number) => {
    const l = results[i]
    if (!l) return
    onClose()
    go(`/scene/${l.slug}`)
  }
  return (
    <dialog
      ref={dialog}
      className="search"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <label>
        <SearchIcon />
        <input
          autoFocus
          value={query}
          placeholder="Try hemoglobin, CRISPR or 6OIM"
          aria-label="Search lessons, ideas or structures"
          onChange={(e) => {
            setQuery(e.target.value)
            setAt(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setAt(Math.min(results.length - 1, at + 1))
            else if (e.key === 'ArrowUp') setAt(Math.max(0, at - 1))
            else if (e.key === 'Enter') pick(at)
            else return
            e.preventDefault()
          }}
        />
      </label>
      <ul ref={list} role="listbox">
        {results.map((l, i) => (
          <li
            key={l.slug}
            role="option"
            aria-selected={i === at}
            onPointerMove={() => setAt(i)}
            onClick={() => pick(i)}
          >
            <strong>{l.title}</strong>
            <small>{l.ready ? 'Ready to explore' : 'Prompt ready to claim'}</small>
            <span>{chapterTitle.get(l.chapter)}</span>
            <SizeBar range={l.range} />
          </li>
        ))}
      </ul>
      {!results.length && (
        <p>
          No lesson covers this yet. Try a broader word, or <a href="/contribute">suggest a scene</a>.
        </p>
      )}
    </dialog>
  )
}
