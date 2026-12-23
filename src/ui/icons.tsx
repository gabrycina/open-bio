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
export const PlusIcon = icon('M8 3v10M3 8h10')
export const MinusIcon = icon('M3 8h10')
export const HomeIcon = icon('M2.500 6V2.500H6M10 2.500h3.500V6M13.500 10v3.500H10M6 13.500H2.500V10')
export const ReviewIcon = icon(
  'M13.500 8.500V13a.7.7 0 0 1-.7.7H3.200a.7.7 0 0 1-.7-.7V3.300a.7.7 0 0 1 .7-.7H9M5.500 7.500L8 10l5.700-6.500',
)
export const LinkIcon = icon(
  'M9.500 2.500h4v4M13.500 2.500L7.500 8.500M11.500 9.500v3.500h-8.500V4.500H6.500',
)
export const BookIcon = icon(
  'M8 4.200C6.500 3 4.500 2.700 2 2.800v9.700c2.500-.1 4.500.2 6 1.400 1.500-1.200 3.500-1.500 6-1.400V2.800c-2.500-.1-4.500.2-6 1.400zM8 4.200v9.700',
)
export const CodeIcon = icon('M5.500 4.500L2 8l3.500 3.500M10.500 4.500L14 8l-3.500 3.500')
export const ShareIcon = icon('M8 10V2M5 4.700L8 1.800l3 2.900M4.500 7.500H3v6.500h10V7.500h-1.500')
export const CenterIcon = icon(
  'M8 1.500v3M8 11.500v3M1.500 8h3M11.500 8h3M8 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z',
)
export const WatchIcon = icon('M2 3.500h12v9H2zM6.700 6v4L10 8z')
/** A round cell with an opening. The same shape is in public/icon.svg, for the browser tab. */
export const Logo = () => (
  <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
    <path
      fill="currentColor"
      stroke="currentColor"
      strokeLinejoin="round"
      d="M27.83 9.30A13.6 13.6 0 1 1 22.70 4.17L22.43 4.44A5.2 5.2 0 1 0 27.56 9.57Z"
    />
  </svg>
)
