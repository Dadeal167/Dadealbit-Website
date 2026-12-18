import { useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { GitHubCat } from './ui-library/cat/github-cat'
import './account-signin.css'

type Point = { x: number; y: number }

const CELL = 2
const WIPE = 14
const HOLD = 900
const BACK = 1 / 1800
const SWAY = 46
const PERIOD = 10

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const ease = (t: number) => t * t * (3 - 2 * t)
function noise(x: number, y: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = ease(x - xi)
  const v = ease(y - yi)
  const a = hash(xi, yi)
  const b = hash(xi + 1, yi)
  const c = hash(xi, yi + 1)
  const d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
const fbm = (x: number, y: number) => 0.6 * noise(x, y) + 0.3 * noise(x * 2.1, y * 2.1) + 0.1 * noise(x * 4.3, y * 4.3)
const step = (a: number, b: number, v: number) => ease(Math.min(1, Math.max(0, (v - a) / (b - a))))

function readTone(box: HTMLElement) {
  const styles = getComputedStyle(box)
  const clear = styles.getPropertyValue('--steam-clear').trim() || '#e4e0ef'
  const steam = styles.getPropertyValue('--steam-fog').trim() || '#ebe8f4'
  const milk = styles.getPropertyValue('--steam-milk').trim() || 'rgb(255 255 255 / .42)'
  const ink = styles.getPropertyValue('--steam-ink').trim() || getComputedStyle(document.documentElement).color || '#29233d'
  return { clear, steam, milk, wisps: [0.85, 0.55] as const, blur: 0.42, ink }
}

function attachSteamGlass(dialog: HTMLDialogElement, signInPanel: HTMLElement, box: HTMLElement, field: HTMLInputElement, cv: HTMLCanvasElement) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let cleanup: (() => void) | null = null
  let sizeKey = ''

  const stop = () => {
    cleanup?.()
    cleanup = null
    sizeKey = ''
    delete box.dataset.steamReady
  }

  const start = () => {
    if (!dialog.open || signInPanel.hidden || reducedMotion.matches) {
      stop()
      return
    }
    const W = box.offsetWidth
    const H = box.offsetHeight
    if (W < 8 || H < 8) {
      stop()
      return
    }
    const DPR = Math.max(2, Math.min(5, window.devicePixelRatio || 1))
    const nextKey = `${W}x${H}@${DPR}`
    if (cleanup && sizeKey === nextKey) return
    stop()

    const ctx = cv.getContext('2d')
    if (!ctx) return
    const tone = readTone(box)
    cv.width = W * DPR
    cv.height = H * DPR
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0)

    const gw = Math.ceil(W / CELL)
    const gh = Math.ceil(H / CELL)
    const fog = new Float32Array(gw * gh).fill(1)
    const pace = new Float32Array(gw * gh)
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) pace[y * gw + x] = 0.35 + 1.3 * fbm(x * 0.07, y * 0.11)
    }

    const layer = () => {
      const c = document.createElement('canvas')
      c.width = W * DPR
      c.height = H * DPR
      const x = c.getContext('2d')!
      x.setTransform(DPR, 0, 0, DPR, 0, 0)
      return [c, x] as const
    }
    const [fogged, fx] = layer()
    const [clear, cx] = layer()
    const [held, hx] = layer()
    const [steamed, sx] = layer()

    const mask = document.createElement('canvas')
    mask.width = gw
    mask.height = gh
    const mx = mask.getContext('2d')!
    const img = mx.createImageData(gw, gh)

    const VW = W + 2 * SWAY
    const VH = H + 24
    const vapour = document.createElement('canvas')
    vapour.width = Math.max(1, Math.ceil(VW / 3))
    vapour.height = Math.max(1, Math.ceil(VH / 3))
    {
      const vx = vapour.getContext('2d')!
      const data = vx.createImageData(vapour.width, vapour.height)
      const seed = Math.random() * 100
      for (let y = 0; y < vapour.height; y++) {
        for (let x = 0; x < vapour.width; x++) {
          const n = fbm(x * 0.085 + seed, y * 0.2 + seed)
          const i = (y * vapour.width + x) * 4
          data.data[i] = data.data[i + 1] = data.data[i + 2] = 255
          data.data[i + 3] = 255 * 0.62 * step(0.32, 0.78, n)
        }
      }
      vx.putImageData(data, 0, 0)
    }

    const born = performance.now()
    const fieldStyle = getComputedStyle(field)
    const left = parseFloat(fieldStyle.paddingLeft) || 16

    const write = (x: CanvasRenderingContext2D, text: string, caret: number) => {
      x.font = `${fieldStyle.fontWeight} ${fieldStyle.fontSize} ${fieldStyle.fontFamily}`
      if ('letterSpacing' in x) x.letterSpacing = fieldStyle.letterSpacing
      x.textBaseline = 'middle'
      x.fillStyle = tone.ink
      const textWidth = x.measureText(text).width
      const maxScroll = Math.max(0, textWidth - (W - left * 2))
      const caretX = caret >= 0 ? x.measureText(text.slice(0, caret)).width : textWidth
      const scroll = field.scrollLeft || (caretX > W - left * 2 ? Math.min(maxScroll, caretX - (W - left * 2)) : 0)
      x.fillText(text, left - scroll, H / 2 + 1)
      if (caret >= 0) {
        x.fillRect(left - scroll + caretX - 0.75, H / 2 - 10, 1.5, 20)
      }
    }

    let typed = ''
    let blinkFrom = 0
    const caretAt = (now: number) => {
      const at = field.selectionStart ?? field.value.length
      const key = `${field.value}|${at}|${field.selectionEnd}`
      if (key !== typed) {
        typed = key
        blinkFrom = now
      }
      const shown = document.activeElement === field
        && field.selectionStart === field.selectionEnd
        && (now - blinkFrom) % 1060 < 530
      return shown ? at : -1
    }

    let drawn = ''
    const paint = (now: number) => {
      const text = field.value
      const caret = caretAt(now)
      const key = `${text}|${field.scrollLeft}|${caret}`
      if (key === drawn) return
      drawn = key
      cx.clearRect(0, 0, W, H)
      cx.fillStyle = tone.clear
      cx.fillRect(0, 0, W, H)
      write(cx, text, caret)

      fx.clearRect(0, 0, W, H)
      fx.fillStyle = tone.steam
      fx.fillRect(0, 0, W, H)
      fx.filter = 'blur(6px)'
      fx.globalAlpha = tone.blur
      write(fx, text, caret)
      fx.filter = 'none'
      fx.globalAlpha = 1
      fx.fillStyle = tone.milk
      fx.fillRect(0, 0, W, H)
    }

    const rub = (p: Point, radius: number) => {
      const x0 = Math.max(0, Math.floor((p.x - radius) / CELL))
      const x1 = Math.min(gw - 1, Math.ceil((p.x + radius) / CELL))
      const y0 = Math.max(0, Math.floor((p.y - radius) / CELL))
      const y1 = Math.min(gh - 1, Math.ceil((p.y + radius) / CELL))
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = Math.hypot((x + 0.5) * CELL - p.x, (y + 0.5) * CELL - p.y)
          if (d >= radius) continue
          const i = y * gw + x
          fog[i] = Math.min(fog[i], step(radius * 0.45, radius, d))
        }
      }
    }

    let last: Point | null = null
    let wiped = -Infinity
    const move = (event: PointerEvent) => {
      const r = box.getBoundingClientRect()
      if (!r.width) return
      const k = W / r.width
      const p = { x: (event.clientX - r.left) * k, y: (event.clientY - r.top) * k }
      const from = last ?? p
      const len = Math.hypot(p.x - from.x, p.y - from.y)
      last = p
      wiped = performance.now()
      const n = Math.max(1, Math.ceil(len / 2))
      for (let s = 1; s <= n; s++) {
        rub({ x: from.x + (p.x - from.x) * s / n, y: from.y + (p.y - from.y) * s / n }, WIPE)
      }
    }
    const leave = () => { last = null }
    box.addEventListener('pointerdown', move)
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerleave', leave)

    box.dataset.steamReady = ''
    sizeKey = nextKey

    let frame = 0
    let prev = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(48, now - prev)
      prev = now
      paint(now)
      if (now - wiped > HOLD) {
        for (let i = 0; i < fog.length; i++) fog[i] = Math.min(1, fog[i] + pace[i] * BACK * dt)
      }
      for (let i = 0; i < fog.length; i++) img.data[i * 4 + 3] = (1 - fog[i]) * 255
      mx.putImageData(img, 0, 0)

      const turn = ((now - born) / (PERIOD * 1000)) * Math.PI * 2
      sx.clearRect(0, 0, W, H)
      sx.drawImage(fogged, 0, 0, W, H)
      sx.imageSmoothingEnabled = true
      sx.imageSmoothingQuality = 'high'
      sx.globalAlpha = tone.wisps[0]
      sx.drawImage(vapour, -SWAY + SWAY * Math.sin(turn), -12 + 5 * Math.sin(2 * turn + 1), VW, VH)
      sx.globalAlpha = tone.wisps[1]
      sx.drawImage(vapour, -SWAY - SWAY * Math.sin(turn + 1.9), -12 - 6 * Math.sin(turn + 0.7), VW, VH)
      sx.globalAlpha = 1

      ctx.clearRect(0, 0, W, H)
      ctx.drawImage(steamed, 0, 0, W, H)
      hx.globalCompositeOperation = 'copy'
      hx.imageSmoothingEnabled = true
      hx.imageSmoothingQuality = 'high'
      hx.drawImage(mask, 0, 0, W, H)
      hx.globalCompositeOperation = 'source-in'
      hx.drawImage(clear, 0, 0, W, H)
      ctx.drawImage(held, 0, 0, W, H)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    cleanup = () => {
      cancelAnimationFrame(frame)
      box.removeEventListener('pointerdown', move)
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerleave', leave)
    }
  }

  const sync = () => {
    if (!dialog.open || signInPanel.hidden || reducedMotion.matches) stop()
    else requestAnimationFrame(start)
  }

  new MutationObserver(sync).observe(dialog, { attributes: true, attributeFilter: ['open'] })
  new MutationObserver(sync).observe(signInPanel, { attributes: true, attributeFilter: ['hidden'] })
  new MutationObserver(() => {
    if (cleanup) {
      sizeKey = ''
      start()
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-site-daylight', 'data-home-season'] })
  if ('ResizeObserver' in window) new ResizeObserver(start).observe(box)
  dialog.addEventListener('close', stop)
  reducedMotion.addEventListener('change', sync)
  sync()
}

function AccountGitHubCat({ fallback, host }: { fallback: HTMLButtonElement; host: HTMLElement }) {
  const [disabled, setDisabled] = useState(fallback.disabled)

  useLayoutEffect(() => {
    host.hidden = false
    fallback.hidden = true
    return () => {
      fallback.hidden = false
      host.hidden = true
    }
  }, [fallback, host])

  useEffect(() => {
    const sync = () => setDisabled(fallback.disabled)
    const observer = new MutationObserver(sync)
    observer.observe(fallback, { attributes: true, attributeFilter: ['disabled'] })
    sync()
    return () => observer.disconnect()
  }, [fallback])

  return (
    <GitHubCat
      className="account-github-cat"
      size={20}
      disabled={disabled}
      data-account-github-active=""
      onClick={() => fallback.click()}
    >
      使用 GitHub 登录
    </GitHubCat>
  )
}

export function mountAccountSignIn(dialog: HTMLDialogElement) {
  const signInPanel = dialog.querySelector<HTMLElement>('[data-account-sign-in]')
  const glass = dialog.querySelector<HTMLElement>('[data-account-steam-glass]')
  const password = dialog.querySelector<HTMLInputElement>('#account-password')
  const canvas = glass?.querySelector<HTMLCanvasElement>('.account-steam-canvas')
  if (signInPanel && glass && password && canvas) {
    attachSteamGlass(dialog, signInPanel, glass, password, canvas)
  }

  const githubWrap = dialog.querySelector<HTMLElement>('[data-lab-github-login]')
  const fallback = githubWrap?.querySelector<HTMLButtonElement>('[data-account-github]')
  const mount = githubWrap?.querySelector<HTMLElement>('[data-lab-github-mount]')
  if (fallback && mount) {
    createRoot(mount).render(<AccountGitHubCat fallback={fallback} host={mount} />)
  }
}
