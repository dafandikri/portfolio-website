import { useLayoutEffect, useState } from 'react'
import { projectsData } from './data/projects'
import type { Project } from './data/schema'
import { swish } from './components/soundEffects'

export function fragment(section: string, label: string) {
  return section + '/' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')
}

export function projectId(project: Project) {
  return fragment('projects', project.title.split(' — ')[0]!)
}

export type Disclosures = { open: string[]; toggle: (id: string) => void }

function readLocation() {
  const id = location.hash.slice(1)
  const saved = history.state?.portfolio
  const open: string[] = saved?.open ?? (/^(awards|experience)\//.test(id) ? [id] : [])
  return { id, open, jump: !saved }
}

// Store expanded rows with the history entry so opening a project from an
// award and going Back restores both the drawer and the reader's position.
export function usePortfolioLinks() {
  const [{ id, open, jump }, setPage] = useState(readLocation)
  const project = projectsData.find(item => projectId(item) === id)

  useLayoutEffect(() => {
    const sync = () => setPage(readLocation())
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  useLayoutEffect(() => {
    const target = document.getElementById(id)
    if (!target) return
    // Settle expanding rows before measuring a linked destination. Otherwise
    // Safari can anchor the page to the row below it as its height changes.
    if (jump) document.documentElement.classList.add('following-link')
    const more = target.closest<HTMLDetailsElement>('.more-projects')
    if (more) more.open = true
    if (!jump) return
    target.scrollIntoView?.({ behavior: 'instant' })
    document.documentElement.classList.remove('following-link')
    if (id.startsWith('experience/')) target.querySelector('summary')?.focus({ preventScroll: true })
  }, [id, jump])

  function visit(next: string, rows: string[], dialog = false) {
    if (!history.state?.portfolio) {
      history.replaceState({ ...history.state, portfolio: { open } }, '')
    }
    history.pushState({ portfolio: { open: rows, dialog } }, '', '#' + next)
    setPage({ id: next, open: rows, jump: false })
  }

  function toggle(row: string) {
    if (open.includes(row)) {
      const remaining = open.filter(item => item !== row)
      const section = row.split('/')[0]!
      visit(remaining.filter(item => item.startsWith(section + '/')).at(-1) ?? section, remaining)
    } else visit(row, [...open, row])
  }

  function select(item: Project) {
    swish()
    visit(projectId(item), open, true)
  }

  function close() {
    swish(true)
    if (history.state?.portfolio?.dialog) {
      history.back()
    } else {
      // A shared URL can be the first entry in a fresh tab.
      history.replaceState(null, '', '#projects')
      setPage({ id: 'projects', open, jump: false })
      // The page stays inert until React unmounts the modal.
      requestAnimationFrame(() => {
        if (location.hash !== '#projects') return
        const card = document.getElementById(id)
        card?.scrollIntoView?.({ behavior: 'instant' })
        card?.focus({ preventScroll: true })
      })
    }
  }

  return { project, select, close, disclosures: { open, toggle } }
}
