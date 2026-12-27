import { HugeiconsIcon } from '@hugeicons/react'
import {
  AsteriskIcon,
  Camera01Icon,
  FavouriteIcon,
  MusicNote03Icon,
  SparklesIcon,
  StarIcon,
} from '@hugeicons/core-free-icons'
import type { CSSProperties, ReactNode } from 'react'

/**
 * The poster behind every piece of glass.
 *
 * It is NOT `position: fixed`: the kit's WebGL engine paints the page into a canvas for each glass
 * lens by walking the DOM (`dom-snapshot.ts`), and fixed/sticky nodes are painted last, on top of
 * everything. A fixed poster would therefore cover the page in the snapshot. Instead the poster is
 * an absolutely positioned layer that is as tall as the document, made of 440 px bands stacked
 * down the page; it sits behind the content in normal stacking order.
 *
 * Moving it: the inner layer reads `--bg-x` / --bg-y` (custom properties written on <html>), so the
 * engine's MutationObserver on documentElement.style sees the change and invalidates every lens.
 */

export const BAND = 440

type Edge = { left?: number; right?: number; top: number }

const box = (s: CSSProperties): CSSProperties => ({ position: 'absolute', ...s })

function Disk({ left, right, top, size, color }: Edge & { size: number; color: string }) {
  return <div style={box({ left, right, top, width: size, height: size, borderRadius: 9999, background: color })} />
}

function Ring({ left, right, top, size, border, color }: Edge & { size: number; border: number; color: string }) {
  return <div style={box({ left, right, top, width: size, height: size, borderRadius: 9999, border: `${border}px solid ${color}` })} />
}

function Chip({ left, right, top, size, radius, color }: Edge & { size: number; radius: number; color: string }) {
  return <div style={box({ left, right, top, width: size, height: size, borderRadius: radius, background: color })} />
}

function Pill({ left, top, width, height, color }: { left: number; top: number; width: number; height: number; color: string }) {
  return <div style={box({ left, top, width, height, borderRadius: 9999, background: color })} />
}

/** Vertical stripes: a column of short bars. */
function StripeCol({ left, right, top, width, height, color, thick = 12, pitch = 24 }: Edge & { width: number; height: number; color: string; thick?: number; pitch?: number }) {
  return (
    <div
      style={box({
        left,
        right,
        top,
        width,
        height,
        backgroundImage: `linear-gradient(180deg, ${color} 0px, ${color} ${thick}px, transparent ${thick}px, transparent ${pitch}px)`,
        backgroundSize: `100% ${pitch}px`,
        backgroundRepeat: 'repeat',
      })}
    />
  )
}

/** Horizontal stripes: a block of rows. */
function StripeRows({ left, right, top, width, height, color, thick = 12, pitch = 24 }: Edge & { width: number; height: number; color: string; thick?: number; pitch?: number }) {
  return (
    <div
      style={box({
        left,
        right,
        top,
        width,
        height,
        backgroundImage: `linear-gradient(90deg, ${color} 0px, ${color} ${thick}px, transparent ${thick}px, transparent ${pitch}px)`,
        backgroundSize: `${pitch}px 100%`,
        backgroundRepeat: 'repeat',
      })}
    />
  )
}

/** A field of dots. */
function Dots({ left, right, top, width, height, color, dot = 3.2, pitch = 24 }: Edge & { width: number; height: number; color: string; dot?: number; pitch?: number }) {
  return (
    <div
      style={box({
        left,
        right,
        top,
        width,
        height,
        backgroundImage: `radial-gradient(circle, ${color} ${dot}px, transparent ${dot + 0.4}px)`,
        backgroundSize: `${pitch}px ${pitch}px`,
        backgroundRepeat: 'repeat',
      })}
    />
  )
}

function Word({ top, size, color = 'var(--ink)', bleed = 10, children }: { top: number; size: number; color?: string; bleed?: number; children: ReactNode }) {
  return (
    <div
      style={box({
        left: -bleed,
        right: -bleed,
        top,
        textAlign: 'center',
        fontSize: size,
        lineHeight: 0.84,
        fontWeight: 900,
        letterSpacing: '-0.06em',
        color,
        whiteSpace: 'nowrap',
        fontFamily: 'inherit',
      })}
    >
      {children}
    </div>
  )
}

function Glyph({ icon, left, right, top, size, color = 'var(--ink)' }: Edge & { icon: Parameters<typeof HugeiconsIcon>[0]['icon']; size: number; color?: string }) {
  return (
    <span style={box({ left, right, top, lineHeight: 0 })}>
      <HugeiconsIcon icon={icon} size={size} color={color} strokeWidth={1.7} />
    </span>
  )
}

/** A full-bleed colour band that carries a word. */
function Band({ top, height, color, children }: { top: number; height: number; color: string; children?: ReactNode }) {
  return <div style={box({ left: -120, right: -120, top, height, background: color })}>{children}</div>
}

const WAVES = Array.from({ length: 6 }, (_, r) => {
  const y = 24 + r * 26
  return `M0 ${y} C 60 ${y - 22} 120 ${y + 22} 180 ${y} S 300 ${y - 22} 360 ${y}`
})

/* ---------- band designs ---------- */

function Refract() {
  return (
    <>
      <Disk right={-58} top={16} size={230} color="var(--c1)" />
      <Word top={112} size={92}>REFRACT</Word>
      <Ring left={-48} top={272} size={150} border={18} color="var(--c2)" />
      <Glyph icon={SparklesIcon} right={22} top={262} size={62} />
      <Disk left={54} top={88} size={26} color="var(--c3)" />
    </>
  )
}

function Bend() {
  return (
    <>
      <StripeCol left={12} top={12} width={104} height={100} color="var(--c3)" />
      <Disk right={16} top={18} size={70} color="var(--c4)" />
      <Band top={124} height={116} color="var(--c2)">
        <Word top={16} size={84} color="#ffffff">BEND 90</Word>
      </Band>
      <Dots left={18} top={266} width={182} height={144} color="var(--c5)" />
      <Ring left={214} top={276} size={96} border={14} color="var(--c1)" />
    </>
  )
}

function Glass() {
  return (
    <>
      <Ring left={-70} top={18} size={262} border={26} color="var(--c4)" />
      <Word top={100} size={90}>GLASS</Word>
      <Glyph icon={MusicNote03Icon} left={40} top={288} size={62} />
      <Chip right={22} top={282} size={62} radius={22} color="var(--c2)" />
    </>
  )
}

function Wave() {
  return (
    <>
      <svg viewBox="0 0 360 172" preserveAspectRatio="none" style={box({ left: 0, top: 0, width: '100%', height: 172 })} aria-hidden>
        {WAVES.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={i % 2 === 0 ? 'var(--c6)' : 'var(--c1)'} strokeWidth={5} strokeLinecap="round" />
        ))}
      </svg>
      <Word top={190} size={80}>WAVE</Word>
      <Disk left={-42} top={236} size={156} color="var(--c3)" />
      <Glyph icon={StarIcon} right={34} top={298} size={56} />
    </>
  )
}

function Year() {
  return (
    <>
      <Word top={14} size={132}>2026</Word>
      <Chip right={18} top={186} size={104} radius={32} color="var(--c5)" />
      <Ring left={26} top={204} size={112} border={14} color="var(--c1)" />
      <Glyph icon={AsteriskIcon} left={46} top={230} size={86} color="var(--ink)" />
      <Pill left={150} top={342} width={128} height={22} color="var(--c2)" />
    </>
  )
}

function Liquid() {
  return (
    <>
      <Word top={52} size={88}>LIQUID</Word>
      <Disk right={-46} top={160} size={188} color="var(--c7)" />
      <StripeRows left={-12} top={292} width={204} height={96} color="var(--c1)" />
      <Glyph icon={Camera01Icon} left={48} top={306} size={60} />
      <Glyph icon={FavouriteIcon} right={78} top={74} size={58} color="var(--c4)" />
    </>
  )
}

const BANDS: (() => ReactNode)[] = [Refract, Bend, Glass, Wave, Year, Liquid]

export function BackdropScene({ bands }: { bands: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden" style={{ background: 'var(--paper)' }}>
      <div
        className="absolute"
        style={{
          left: -120,
          right: -120,
          top: -120,
          bottom: -120,
          transform: 'translate3d(var(--bg-x, 0px), var(--bg-y, 0px), 0)',
        }}
      >
        {Array.from({ length: bands }, (_, i) => {
          const Design = BANDS[i % BANDS.length]
          return (
            <div key={i} className="absolute inset-x-0" style={{ top: i * BAND, height: BAND }}>
              <Design />
            </div>
          )
        })}
      </div>
    </div>
  )
}
