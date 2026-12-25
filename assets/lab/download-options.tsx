import { useId, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { GlowButton } from './ui-library/glow/glow-button'

type DownloadLink = {
  href: string
  label: string
  download?: string
}

function DownloadOptions({ fallback, host, links }: {
  fallback: HTMLAnchorElement
  host: HTMLElement
  links: DownloadLink[]
}) {
  const id = useId()
  const popover = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    host.hidden = false
    fallback.hidden = true
    return () => {
      fallback.hidden = false
      host.hidden = true
    }
  }, [fallback, host])

  return <>
    <GlowButton palette="chrome" popoverTarget={id}>查看下载选项</GlowButton>
    <div id={id} ref={popover} className="lab-download-popover" popover="auto" role="group" aria-label="编辑器下载选项">
      {links.map(({ href, label, download }) => (
        <a key={href} href={href} download={download} onClick={() => popover.current?.hidePopover()}>
          {label}
        </a>
      ))}
    </div>
  </>
}

export function mountDownloadOptions(container: HTMLElement) {
  const fallback = container.querySelector<HTMLAnchorElement>('a')
  const host = container.querySelector<HTMLElement>('[data-lab-glow-mount]')
  const html = document.querySelector<HTMLAnchorElement>('[data-editor-download]')
  const zip = document.querySelector<HTMLAnchorElement>('[data-editor-download-mirror]')
  if (!fallback || !host || !html || !('popoverTargetElement' in HTMLButtonElement.prototype)) return

  const links: DownloadLink[] = [
    { href: html.href, label: '下载单文件 HTML' },
  ]
  const zipHref = zip && !zip.hidden ? zip.getAttribute('href')?.trim() : ''
  if (zipHref) {
    links.push({ href: zip.href, label: '从官网下载 ZIP', download: zip.download || undefined })
  }
  links.push({ href: fallback.href, label: '查看 GitHub 发布页' })

  createRoot(host).render(<DownloadOptions fallback={fallback} host={host} links={links} />)
}
