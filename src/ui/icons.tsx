import type { ReactNode, SVGProps } from 'react'

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'strokeWidth'> & {
  size?: number
  strokeWidth?: number
}

function Stroke({ size = 24, strokeWidth = 2.4, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export function IconHome(props: IconProps) {
  return (
    <Stroke {...props}>
      <path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </Stroke>
  )
}

export function IconRankings(props: IconProps) {
  return (
    <Stroke {...props}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8" />
    </Stroke>
  )
}

export function IconDeck(props: IconProps) {
  return (
    <Stroke {...props}>
      <rect x="3" y="6" width="10" height="14" rx="2" />
      <path d="M9 6l1-3 11 3-4 14-4-1" />
    </Stroke>
  )
}

export function IconProfile(props: IconProps) {
  return (
    <Stroke {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-9 16-9 16 0" />
    </Stroke>
  )
}

/** Play outline: side bar. */
export function IconPlay(props: IconProps) {
  return (
    <Stroke {...props}>
      <path d="M7 4.8v14.4a1 1 0 0 0 1.5.9l12-7.2a1 1 0 0 0 0-1.8l-12-7.2a1 1 0 0 0-1.5.9z" />
    </Stroke>
  )
}

/** Play filled: the raised button in the phone tab bar. */
export function IconPlayFilled({ size = 26, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...rest}>
      <path
        d="M7 4.5c0-1.5 1.5-2.3 2.8-1.5l11 7.3c1.2.8 1.2 2.6 0 3.4l-11 7.3C8.5 21.8 7 21 7 19.5z"
        fill="currentColor"
      />
    </svg>
  )
}

export function IconGlobe({ size = 18, ...rest }: IconProps) {
  return (
    <Stroke size={size} strokeWidth={2} {...rest}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18" />
    </Stroke>
  )
}

export function IconClock({ size = 16, ...rest }: IconProps) {
  return (
    <Stroke size={size} {...rest}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Stroke>
  )
}

/** The streak flame is always gold. */
export function IconFlame({ size = 24, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...rest}>
      <path
        d="M13 1c1 5-6 8-6 13 0 1 .5 2.5 1.2 3.2C7.5 13.5 12 12 12.5 9c3.5 2.5 6 5.5 6 9A7 7 0 0 1 12 23a7.5 7.5 0 0 1-7.5-7.5C4.5 9 11 6 13 1z"
        fill="currentColor"
      />
    </svg>
  )
}

export function IconCheck({ size = 16, ...rest }: IconProps) {
  return (
    <Stroke size={size} strokeWidth={3.4} {...rest}>
      <path d="M5 12l5 5L20 7" />
    </Stroke>
  )
}

export function IconBack({ size = 22, ...rest }: IconProps) {
  return (
    <Stroke size={size} {...rest}>
      <path d="M15 5l-7 7 7 7" />
    </Stroke>
  )
}

export function IconMenu({ size = 22, ...rest }: IconProps) {
  return (
    <Stroke size={size} {...rest}>
      <path d="M5 8h14M5 16h14" />
    </Stroke>
  )
}

export function IconClose({ size = 22, ...rest }: IconProps) {
  return (
    <Stroke size={size} {...rest}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Stroke>
  )
}
