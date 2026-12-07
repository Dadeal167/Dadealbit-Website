import { createRoot } from 'react-dom/client'
import { ProjectCard } from './ui-library/project-card/project-card'
import styles from './ui-library/project-card/project-card.module.css'
import './project-card.css'

const title = '上手清单'
const stages: Readonly<Record<string, string>> = {
  Lead: '待开始',
  Negotiating: '上手中',
  Legal: '待检查',
  Won: '已完成',
}

export function mountProjectCard(host: HTMLElement) {
  const steps = document.getElementById('quickstart-steps')
  if (!steps) return

  const tasks = Array.from(steps.querySelectorAll(':scope > li > h3'), (heading, index) => ({
    id: `step-${index + 1}`,
    label: heading.textContent?.trim() ?? '',
  })).filter(({ label }) => label)
  if (!tasks.length) return

  function syncCard() {
    const card = host.querySelector<HTMLElement>(`.${styles.root}`)
    if (!card) return

    // The Lab component has fixed sales copy. Translate its text nodes in place
    // so its keyed elements keep their animated lifecycle.
    const stageLabels = card.querySelectorAll(`.${styles.sizer} > span, .${styles.words} > span, .${styles.option} > span`)
    for (const label of stageLabels) {
      const node = label.firstChild
      const translated = node?.nodeValue && stages[node.nodeValue]
      if (node && translated) node.nodeValue = translated
    }

    const choices = card.querySelector(`.${styles.options}`)
    if (choices?.getAttribute('aria-label') === 'Stage') choices.setAttribute('aria-label', '上手阶段')
    for (const caption of card.querySelectorAll(`.${styles.caption} > span`)) {
      const node = caption.firstChild
      const completed = node?.nodeValue?.match(/^All (\d+) closed$/)
      if (node && completed) node.nodeValue = `已完成全部 ${completed[1]} 项`
    }

    const action = card.querySelector(`.${styles.action}`)?.firstChild
    if (action?.nodeValue === 'View deal') action.nodeValue = '查看详细步骤'

    const status = card.querySelector<HTMLElement>(`.${styles.words} > span:not([data-out])`)
    const measured = Array.from(card.querySelectorAll<HTMLElement>(`.${styles.sizer} > span`))
      .find((label) => label.textContent === status?.textContent)
    const toggle = card.querySelector<HTMLButtonElement>(`.${styles.toggle}`)
    const done = card.querySelectorAll('[role="checkbox"][aria-checked="true"]').length
    const accessibleName = `${title}，已完成 ${done} 项，共 ${tasks.length} 项` + (status?.textContent ? `，${status.textContent}` : '')
    if (toggle && toggle.getAttribute('aria-label') !== accessibleName) toggle.setAttribute('aria-label', accessibleName)

    if (host.hidden) {
      card.dataset.quickstartCard = ''
      for (const fold of card.querySelectorAll<HTMLElement>(`.${styles.wide}`)) fold.dataset.quickstartCardFold = ''
      host.hidden = false
      const name = card.querySelector<HTMLElement>(`.${styles.name} > span`)
      if (name) card.style.setProperty('--pc-name', `${name.offsetWidth + 1}px`)
    }

    if (measured) {
      const width = `${measured.offsetWidth + 1}px`
      if (card.style.getPropertyValue('--pc-label') !== width) card.style.setProperty('--pc-label', width)
    }

    const active = document.activeElement
    if (toggle?.getAttribute('aria-expanded') === 'false' && active?.closest('[inert]') && card.contains(active)) {
      toggle.focus({ preventScroll: true })
    }
  }

  new MutationObserver(syncCard).observe(host, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['aria-checked', 'data-open'],
  })

  host.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest(`.${styles.action}`)) return
    steps.tabIndex = -1
    steps.focus({ preventScroll: true })
    steps.scrollIntoView({ block: 'start' })
  })

  createRoot(host).render(<ProjectCard title={title} tasks={tasks} members={[]} defaultStatus="lead" />)
}
