const icon = (d: string) =>
  function Icon() {
    return (
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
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
export const BackIcon = icon('M10 3L5 8l5 5')
export const NextIcon = icon('M6 3l5 5-5 5')
export const ListIcon = icon('M6 4h7.500M6 8h7.500M6 12h7.500M2.600 4h.01M2.600 8h.01M2.600 12h.01')
export const PinIcon = icon(
  'M8 14.500S3 10.200 3 6.500a5 5 0 0 1 10 0c0 3.700-5 8-5 8zM8 8.300a1.800 1.800 0 1 0 0-3.600 1.800 1.800 0 0 0 0 3.600z',
)
export const ClockIcon = icon('M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12zM8 4.700V8l2.200 1.500')
export const PersonIcon = icon(
  'M8 7.500a2.700 2.700 0 1 0 0-5.400 2.700 2.700 0 0 0 0 5.400zM2.800 14a5.200 5.200 0 0 1 10.400 0',
)
export const TopicsIcon = icon(
  'M2.500 2.500h4.500v4.500H2.500zM9 2.500h4.500v4.500H9zM2.500 9h4.500v4.500H2.500zM9 9h4.500v4.500H9z',
)
export const StarLineIcon = icon(
  'M8 1.800l1.900 3.900 4.300.6-3.100 3 .7 4.300L8 11.600l-3.800 2 .7-4.300-3.100-3 4.300-.6z',
)
export const ShareIcon = icon('M8 10V2M5 4.700L8 1.800l3 2.900M4.500 7.500H3v6.500h10V7.500h-1.500')
export const FocusIcon = icon(
  'M8 12.2A4.2 4.2 0 1 0 8 3.8a4.2 4.2 0 0 0 0 8.4zM8 1.6v2.2M8 12.2v2.2M1.6 8h2.2M12.2 8h2.2',
)
/** A cell and its nucleus. The same shape is in public/icon.svg, for the browser tab. */
export const Logo = () => (
  <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M15.500 2.300C23.700 1.900 29.700 7.500 29.700 15.500C29.700 24 24 29.700 16 29.700C8 29.700 2.300 24.500 2.300 16.500C2.300 8.500 7.500 2.700 15.500 2.300ZM19.300 7.700a5.200 5.200 0 1 0 0 10.400a5.200 5.200 0 1 0 0-10.400Z"
    />
  </svg>
)

/** Checked by an expert, on the map, or open for anyone to draw. The middle one is a cell with
 *  its nucleus, like the mark of the site. */
export const StageIcon = ({ stage }: { stage: 'checked' | 'drawn' | 'open' }) => (
  <svg viewBox="0 0 20 20" width="20" height="20" className={`stage ${stage}`} aria-hidden="true">
    {stage === 'checked' ? (
      <>
        <circle cx="10" cy="10" r="9" fill="currentColor" />
        <path
          d="M6 10.300l2.800 2.800L14.200 7.400"
          fill="none"
          stroke="#fff"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ) : stage === 'drawn' ? (
      <>
        <circle cx="10" cy="10" r="8.100" fill="none" stroke="currentColor" strokeWidth="1.700" />
        <circle cx="10" cy="10" r="3.600" fill="currentColor" />
      </>
    ) : (
      <>
        <circle
          cx="10"
          cy="10"
          r="8.100"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.500"
          strokeDasharray="2.900 2.189"
        />
        <path
          d="M10 6.800v6.400M6.800 10h6.400"
          stroke="currentColor"
          strokeWidth="1.500"
          strokeLinecap="round"
        />
      </>
    )}
  </svg>
)
