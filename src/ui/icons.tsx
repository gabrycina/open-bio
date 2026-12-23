const icon = (d: string) =>
  function Icon() {
    return (
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
const solid = (d: string) =>
  function Icon() {
    return (
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path d={d} fill="currentColor" />
      </svg>
    )
  }
export const PlayIcon = solid('M4 2.2v11.6c0 .5.5.8 1 .5l9-5.8a.6.6 0 0 0 0-1L5 1.7c-.5-.3-1 0-1 .5z')
export const PauseIcon = solid('M3.5 2h3v12h-3zM9.5 2h3v12h-3z')
export const StarIcon = solid('M8 1.2l2.1 4.3 4.7.7-3.4 3.3.8 4.7L8 12l-4.2 2.2.8-4.7L1.200 6.200l4.700-.7z')
export const SearchIcon = icon('M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10zM10.700 10.700L14 14')
export const CloseIcon = icon('M3.500 3.500l9 9M12.500 3.500l-9 9')
export const MenuIcon = icon('M2.500 4.500h11M2.500 8h11M2.500 11.500h11')
export const CheckIcon = icon('M3 8.500l3.200 3.200L13 5')
