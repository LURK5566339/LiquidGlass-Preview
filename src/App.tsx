import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Book02Icon,
  CloudIcon,
  Drag01Icon,
  FavouriteIcon,
  Home03Icon,
  Layers01Icon,
  Moon02Icon,
  NavigationIcon,
  Notification01Icon,
  PencilIcon,
  Search01Icon,
  Sun03Icon,
  UserIcon,
} from '@hugeicons/core-free-icons'

import { GlassActionButton, GlassButton, GlassCard, GlassSlideToConfirm, GlassTabs } from '@/components/liquid-glass'
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { Checkbox } from '@/components/liquid-glass/controls/Checkbox'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { GlassTabBar } from '@/components/liquid-glass/glass-tab-bar'
import { GlassSearch } from '@/components/liquid-glass/glass-search'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
  GlassDialogTrigger,
} from '@/components/liquid-glass/glass-dialog'
import { GlassToaster, createToaster } from '@/components/liquid-glass/glass-toast'
import { GlassDateReel } from '@/components/liquid-glass/glass-date-reel'
import { BAND, BackdropScene } from '@/demo/BackdropScene'

type Theme = 'light' | 'dark'

const LIMIT = 110
const REPO_URL = 'https://github.com/bilalgursen/liquid-glass'
const PREVIEW_REPO_URL = 'https://github.com/LURK5566339/LiquidGlass-Preview'
const KIT_VERSION = '0.1.0-beta.13'
const KIT_COMMIT = '2107a38'

const clamp = (v: number) => Math.max(-LIMIT, Math.min(LIMIT, v))
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function readInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem('lg-preview-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* storage may be blocked: fall through to the media query */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [bands, setBands] = useState(8)
  const contentRef = useRef<HTMLDivElement>(null)

  /* Theme is a class on <html>: the kit reads it for its dark: styles, and its engine watches
     documentElement.className, so every lens re-reads the poster when it flips. */
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    try {
      window.localStorage.setItem('lg-preview-theme', theme)
    } catch {
      /* private mode: the choice just won't survive a reload */
    }
  }, [theme])

  /* The poster reads these two custom properties. Writing them on documentElement.style is also
     what makes the kit repaint: its MutationObserver watches that style attribute and calls
     invalidateAll() (coalesced to one frame). */
  useLayoutEffect(() => {
    const style = document.documentElement.style
    style.setProperty('--bg-x', `${offset.x}px`)
    style.setProperty('--bg-y', `${offset.y}px`)
  }, [offset.x, offset.y])

  /* How many 440 px poster bands are needed to cover the whole document. */
  useEffect(() => {
    const el = contentRef.current
    if (!el) return
    const measure = () => {
      const h = Math.max(el.offsetHeight, document.documentElement.scrollHeight)
      setBands(Math.max(4, Math.ceil((h + 240) / BAND) + 1))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number } | null>(null)

  const onGripDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: offset.x, oy: offset.y }
    setDragging(true)
  }, [offset.x, offset.y])

  const onGripMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const nx = clamp(Math.round(d.ox + (e.clientX - d.sx)))
    const ny = clamp(Math.round(d.oy + (e.clientY - d.sy)))
    setOffset((prev) => (prev.x === nx && prev.y === ny ? prev : { x: nx, y: ny }))
  }, [])

  const onGripUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    setDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
  }, [])

  const onSlide = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const x = Number(e.target.value)
    setOffset((prev) => (prev.x === x ? prev : { ...prev, x }))
  }, [])

  return (
    <div className="relative isolate min-h-screen">
      <BackdropScene bands={bands} />

      <div ref={contentRef} className="relative z-10 mx-auto w-full max-w-[440px] px-4 pt-6 pb-14">
        <Header />

        {/* The grip and the theme switch float just below the top edge while you scroll, so you
            can nudge the poster under any component without scrolling back up. */}
        <div className="sticky top-2 z-30 mt-6 flex items-stretch gap-2">
          <div
            aria-hidden="true"
            onPointerDown={onGripDown}
            onPointerMove={onGripMove}
            onPointerUp={onGripUp}
            onPointerCancel={onGripUp}
            onLostPointerCapture={() => {
              if (drag.current) {
                drag.current = null
                setDragging(false)
              }
            }}
            className="flex h-[52px] flex-1 touch-none items-center justify-center gap-2.5 rounded-full border select-none"
            style={{
              background: dragging ? 'var(--ink)' : 'var(--paper)',
              color: dragging ? 'var(--paper)' : 'var(--ink)',
              borderColor: 'var(--rule-strong)',
              cursor: dragging ? 'grabbing' : 'grab',
            }}
          >
            <HugeiconsIcon icon={Drag01Icon} size={20} />
            <span className="text-[14px] font-semibold tracking-[-0.01em]">{dragging ? '松手停住' : '按住拖动背景'}</span>
            <span className="font-mono text-[10px] tracking-[0.2em] opacity-60">DRAG</span>
          </div>

          <button
            type="button"
            aria-label={theme === 'dark' ? '切换到浅色' : '切换到深色'}
            aria-pressed={theme === 'dark'}
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="grid size-[52px] shrink-0 place-items-center rounded-full border"
            style={{ background: 'var(--paper)', color: 'var(--ink)', borderColor: 'var(--rule-strong)' }}
          >
            <HugeiconsIcon icon={theme === 'dark' ? Sun03Icon : Moon02Icon} size={22} />
          </button>
        </div>

        <section
          className="mt-3 rounded-[24px] border px-4 pt-3 pb-1"
          style={{ background: 'var(--paper)', borderColor: 'var(--rule)' }}
          aria-label="背景位置"
        >
          <div className="flex items-baseline justify-between">
            <label htmlFor="bg-x" className="text-[13px] font-semibold">
              背景横向位置
            </label>
            <span className="font-mono text-[11px] tabular-nums opacity-65">
              {offset.x > 0 ? '+' : ''}
              {offset.x} px
            </span>
          </div>
          <input
            id="bg-x"
            className="backdrop-range"
            type="range"
            min={-LIMIT}
            max={LIMIT}
            step={1}
            value={offset.x}
            onChange={onSlide}
          />
          <p className="pb-2 text-[12px] leading-snug opacity-70">
            滑块只调横向，上面的把手可同时拖横向和纵向。背景一动，玻璃里的折射就跟着变。
          </p>
        </section>

        <Showcase theme={theme} />

        <Footer />
      </div>
    </div>
  )
}

function Header() {
  return (
    <header className="on-scene pt-2">
      <p className="font-mono text-[11px] font-semibold tracking-[0.24em] uppercase opacity-70">Liquid Glass UI · 组件预览</p>
      <h1 className="mt-3 text-[58px] leading-[0.85] font-black tracking-[-0.06em]">
        Liquid
        <br />
        Glass<span style={{ color: 'var(--c1)' }}>.</span>
      </h1>
      <p className="mt-4 max-w-[19rem] text-[15px] leading-[1.55] font-medium">
        真实 WebGL2 折射的液态玻璃组件库。往下滚，每个组件都悬在同一张彩色海报上；拖动背景，看玻璃怎么弯折、模糊和色散背后的文字与色块。
      </p>

      <ul className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2 font-mono text-[11px] font-medium">
        <MetaChip>UI SDK {KIT_VERSION}</MetaChip>
        <MetaChip>MIT License</MetaChip>
        <MetaChip>commit {KIT_COMMIT}</MetaChip>
        <li>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 underline decoration-1 underline-offset-2"
            style={{ borderColor: 'var(--rule-strong)' }}
          >
            bilalgursen/liquid-glass
            <HugeiconsIcon icon={ArrowUpRight01Icon} size={12} strokeWidth={2.2} />
          </a>
        </li>
      </ul>
    </header>
  )
}

function MetaChip({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-full border px-2.5 py-1" style={{ borderColor: 'var(--rule-strong)' }}>
      {children}
    </li>
  )
}

function Footer() {
  return (
    <footer className="on-scene mt-14 border-t pt-5 text-[12px] leading-relaxed" style={{ borderColor: 'var(--rule)' }}>
      <p className="opacity-80">
        Liquid Glass UI 由 Bilal Abdullah Gürşen 开源，MIT 许可；组件用官方 shadcn CLI 原样装入，没有改写。
      </p>
      <p className="mt-1 font-mono text-[11px] opacity-70">
        <a href={REPO_URL} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2">
          github.com/bilalgursen/liquid-glass
        </a>
        <span> · </span>
        <a href={PREVIEW_REPO_URL} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2">
          github.com/LURK5566339/LiquidGlass-Preview
        </a>
      </p>
    </footer>
  )
}

/* --------------------------------------------------------------------------------------------- */
/*  Showcase: one cell per component, in the order of the brief.                                  */
/* --------------------------------------------------------------------------------------------- */

const Showcase = memo(function Showcase({ theme }: { theme: Theme }) {
  return (
    <main className="mt-10 flex flex-col gap-11">
      <ButtonsCell />
      <ActionCell />
      <SliderCell theme={theme} />
      <SwitchCell theme={theme} />
      <CheckboxCell theme={theme} />
      <SelectCell />
      <TabsCell />
      <TabBarCell />
      <CardCell />
      <SearchCell />
      <DialogCell />
      <ToastCell />
      <SlideCell />
      <DateReelCell />
    </main>
  )
})

function Caption({ children }: { children: ReactNode }) {
  return (
    <p className="on-scene mt-2.5 text-center font-mono text-[11px] font-medium tracking-[0.16em] uppercase opacity-70">
      {children}
    </p>
  )
}

function Cell({ caption, children, className = '' }: { caption: string; children: ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col items-center ${className}`}>
      {children}
      <Caption>{caption}</Caption>
    </section>
  )
}

function ButtonsCell() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-x-5 gap-y-3">
      <div className="flex flex-col items-center">
        <GlassButton size="lg" icon={<HugeiconsIcon icon={ArrowRight01Icon} />} iconPosition="end">
          继续
        </GlassButton>
        <Caption>GlassButton · clear</Caption>
      </div>
      <div className="flex flex-col items-center">
        <GlassButton size="lg" material="tinted" className="bg-[#2144ff] text-white">
          立即体验
        </GlassButton>
        <Caption>GlassButton · tinted</Caption>
      </div>
    </div>
  )
}

function ActionCell() {
  return (
    <Cell caption="GlassActionButton">
      <GlassActionButton size="lg" pendingLabel="检测中" successLabel="已完成" resetAfter={2400} onAction={() => wait(1500)}>
        开始检测
      </GlassActionButton>
    </Cell>
  )
}

function SliderCell({ theme }: { theme: Theme }) {
  const [value, setValue] = useState(64)
  return (
    <Cell caption="RangeSlider" className="w-full">
      <div className="w-full max-w-[340px]">
        <RangeSlider
          label="音量"
          theme={theme}
          size="lg"
          color="#ff4a1c"
          value={value}
          onChange={setValue}
          startIcon="volume"
          endIcon="bell"
          showValue
        />
      </div>
    </Cell>
  )
}

function SwitchCell({ theme }: { theme: Theme }) {
  const [on, setOn] = useState(true)
  return (
    <Cell caption="Switch">
      <Switch
        label="震动反馈"
        description="按下时轻震一下"
        theme={theme}
        size="lg"
        color="#2144ff"
        checked={on}
        onChange={setOn}
      />
    </Cell>
  )
}

function CheckboxCell({ theme }: { theme: Theme }) {
  const [on, setOn] = useState(true)
  return (
    <Cell caption="Checkbox">
      <Checkbox
        label="记住这台设备"
        description="下次打开不用重新设置"
        theme={theme}
        size="lg"
        color="#08a56c"
        checked={on}
        onChange={setOn}
      />
    </Cell>
  )
}

const CITY_OPTIONS = [
  { value: 'fangchenggang', label: '防城港', group: '广西' },
  { value: 'nanning', label: '南宁', group: '广西' },
  { value: 'guilin', label: '桂林', group: '广西' },
  { value: 'shenzhen', label: '深圳', group: '广东' },
  { value: 'guangzhou', label: '广州', group: '广东' },
  { value: 'hangzhou', label: '杭州', group: '浙江' },
  { value: 'shanghai', label: '上海', group: '直辖市' },
]

function SelectCell() {
  const [city, setCity] = useState<string | null>(null)
  return (
    <Cell caption="GlassSelect" className="w-full">
      <GlassSelect
        label="目的地"
        placeholder="选择城市"
        search="搜索城市"
        value={city}
        onValueChange={setCity}
        options={CITY_OPTIONS}
      />
    </Cell>
  )
}

type Range = 'day' | 'week' | 'month'

const RANGE_OPTIONS: { value: Range; label: string }[] = [
  { value: 'day', label: '今天' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
]

function TabsCell() {
  const [range, setRange] = useState<Range>('week')
  return (
    <Cell caption="GlassTabs">
      <GlassTabs aria-label="时间范围" size="lg" value={range} onValueChange={setRange} options={RANGE_OPTIONS} />
    </Cell>
  )
}

type Tab = 'home' | 'search' | 'saved' | 'me'

const TABS: { value: Tab; label: string; icon: ReactNode }[] = [
  { value: 'home', label: '首页', icon: <HugeiconsIcon icon={Home03Icon} /> },
  { value: 'search', label: '搜索', icon: <HugeiconsIcon icon={Search01Icon} /> },
  { value: 'saved', label: '收藏', icon: <HugeiconsIcon icon={FavouriteIcon} /> },
  { value: 'me', label: '我的', icon: <HugeiconsIcon icon={UserIcon} /> },
]

function TabBarCell() {
  const [tab, setTab] = useState<Tab>('home')
  return (
    <Cell caption="GlassTabBar" className="w-full">
      <div className="relative h-[108px] w-full">
        <GlassTabBar
          aria-label="主导航"
          className="absolute bottom-2 left-1/2 w-[calc(100%-1.5rem)] -translate-x-1/2"
          value={tab}
          onValueChange={setTab}
          items={TABS}
        />
      </div>
    </Cell>
  )
}

function CardCell() {
  return (
    <Cell caption="GlassCard" className="w-full">
      <GlassCard className="flex w-full max-w-[336px] items-start justify-between p-5">
        <div>
          <p className="flex items-center gap-1 text-[13px] font-semibold">
            防城港
            <HugeiconsIcon icon={NavigationIcon} className="size-3.5 fill-current" />
          </p>
          <p className="mt-1.5 text-[46px] leading-none font-light tracking-[-0.04em]">21°</p>
        </div>
        <div className="text-[12px] leading-snug font-semibold">
          <HugeiconsIcon icon={CloudIcon} className="mb-1.5 size-6 fill-current" />
          <p>多云</p>
          <p className="opacity-80">高 23° 低 17°</p>
        </div>
      </GlassCard>
    </Cell>
  )
}

const SEARCH_LAYERS = [
  {
    value: 'components',
    label: '组件',
    icon: <HugeiconsIcon icon={Layers01Icon} />,
    items: [
      'GlassButton',
      'GlassActionButton',
      'GlassTabs',
      'GlassTabBar',
      'GlassCard',
      'GlassSearch',
      'GlassDialog',
      'GlassToaster',
      'GlassSlideToConfirm',
      'GlassDateReel',
      'GlassSelect',
      'RangeSlider',
      'Switch',
      'Checkbox',
    ].map((name) => ({ value: name, label: name, description: 'components/liquid-glass' })),
  },
  {
    value: 'docs',
    label: '文档',
    icon: <HugeiconsIcon icon={Book02Icon} />,
    items: [
      { value: 'install', label: 'Installation', description: 'shadcn CLI 或手动复制' },
      { value: 'theming', label: 'Theming', description: '浅色与深色' },
      { value: 'license', label: 'License', description: 'MIT' },
    ],
  },
]

function SearchCell() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <Cell caption="GlassSearch" className="w-full">
      <div className="flex w-full flex-col items-center gap-2">
        <GlassSearch
          label="搜索组件"
          placeholder="搜索组件或文档"
          className="w-full max-w-[336px]"
          layers={SEARCH_LAYERS}
          onAction={(item) => setPicked(item.label)}
        />
        {picked && <p className="on-scene text-[12px] opacity-75">已选择 {picked}</p>}
      </div>
    </Cell>
  )
}

function DialogCell() {
  const [name, setName] = useState('析刻工作台')
  return (
    <Cell caption="GlassDialog">
      <GlassDialog>
        <GlassDialogTrigger size="lg" icon={<HugeiconsIcon icon={PencilIcon} />} iconPosition="start">
          {name}
        </GlassDialogTrigger>
        <GlassDialogContent>
          <GlassDialogTitle>重命名工作台</GlassDialogTitle>
          <GlassDialogDescription>团队里的每个人都会看到新的名字。</GlassDialogDescription>
          <form
            method="dialog"
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              const next = String(new FormData(event.currentTarget).get('name') ?? '').trim()
              if (next) setName(next)
            }}
          >
            <input
              name="name"
              aria-label="工作台名称"
              defaultValue={name}
              required
              autoComplete="off"
              className="-mx-2 h-12 rounded-full bg-current/8 px-5 outline-none placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]"
            />
            <GlassDialogFooter>
              <GlassDialogClose>取消</GlassDialogClose>
              <GlassDialogClose type="submit" variant="solid">
                保存
              </GlassDialogClose>
            </GlassDialogFooter>
          </form>
        </GlassDialogContent>
      </GlassDialog>
    </Cell>
  )
}

function ToastCell() {
  const [toaster] = useState(() => createToaster())
  useEffect(() => {
    return () => {
      void toaster.dismiss()
    }
  }, [toaster])
  const notify = () => {
    toaster('扫描完成', {
      description: '3 个安装包 · 未发现风险',
      action: { label: '查看' },
    })
  }
  return (
    <Cell caption="GlassToaster">
      <GlassButton size="lg" icon={<HugeiconsIcon icon={Notification01Icon} />} iconPosition="start" onClick={notify}>
        弹出通知
      </GlassButton>
      <GlassToaster toaster={toaster} title="通知" />
    </Cell>
  )
}

function SlideCell() {
  return (
    <Cell caption="GlassSlideToConfirm" className="w-full">
      <div className="w-full max-w-[336px]">
        <GlassSlideToConfirm
          size="lg"
          pendingLabel="解锁中"
          successLabel="已解锁"
          resetAfter={2600}
          onConfirm={() => wait(1400)}
        >
          滑动解锁
        </GlassSlideToConfirm>
      </div>
    </Cell>
  )
}

function DateReelCell() {
  const initial = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + 1)
    d.setHours(9, 0, 0, 0)
    const p = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
  }, [])
  return (
    <Cell caption="GlassDateReel" className="w-full">
      <GlassDateReel aria-label="提醒时间" defaultValue={initial} minuteStep={5} locale="zh-CN" hourCycle={24} />
    </Cell>
  )
}
