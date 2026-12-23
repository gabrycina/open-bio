import { REPO } from '../content/catalog'
import { MenuIcon, SearchIcon, StarIcon } from './icons'
import { Link } from './Link'

export function TopBar({ onSearch, onMenu }: { onSearch(): void; onMenu?: () => void }) {
  return (
    <header className="topbar">
      {onMenu && (
        <button className="quiet menu" onClick={onMenu} aria-label="Show lessons">
          <MenuIcon />
        </button>
      )}
      <Link href="/" className="wordmark">
        Open Bio
      </Link>
      <button className="searchbox" onClick={onSearch}>
        <SearchIcon />
        <span>Search lessons, ideas or structures</span>
        <kbd>/</kbd>
      </button>
      <nav>
        <Link href="/contribute">Contribute a scene</Link>
        <a className="star" href={REPO}>
          <StarIcon />
          <span>Star on GitHub</span>
        </a>
      </nav>
    </header>
  )
}
