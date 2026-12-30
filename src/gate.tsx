import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import {
  CodeXml,
  GraduationCap,
  ArrowRight,
  ChevronLeft,
  RotateCcw,
  Search,
  BookOpen,
  ListChecks,
  Menu,
  X,
  ExternalLink,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Check,
} from 'lucide-react'
import '@fontsource-variable/geist'
import './style.css'
import './gate.css'
import data from './gate.json'
import archive from './history.json'
import { ArchiveText } from './ArchiveText'
import excluded2027 from './gate-2027-excluded.json'
import keyData from './gate-study-keys.json'
import guideData from './gate-study-guides.json'
import workedData from './gate-study-solutions.json'
import topicOverrideData from './gate-topic-overrides.json'
import questionSupplementData from './gate-question-supplements.json'

type StudyKey = {kind: string; level: string; display: string; source?: string; discussion?: string; choices?: string[]; alternatives?: boolean; choiceSets?: string[][]}
type StudyGuide = {principle: string; steps: string[]}
const officialKeySources = keyData.official as Record<string,string>
const studyKeys = Object.fromEntries(Object.entries(keyData.items).map(([id,row]) => {
  const [kind, destination, display, choices, choiceSets] = row as [string,string,string,string[],string[][]]
  const discussion = destination.startsWith('https://') ? destination : 'https://gateoverflow.in/' + destination
  const official = officialKeySources[id.split('/')[0]]
  const level = official ? 'official' : ['choices','numeric','disputed'].includes(kind) ? 'archive' : 'none'
  return [id, {kind, discussion, display, choices, choiceSets, level, source: official || (level === 'archive' ? discussion : undefined)}]
})) as Record<string,StudyKey>
const topicGuides = guideData as Record<string, StudyGuide>
const workedSolutions = workedData as Record<string, StudyGuide>
const explanationStorage = 'gate-explanation-hidden-v1'
function keyLabel(entry?: StudyKey) {
  if (!entry || entry.kind === 'unverified' || entry.kind === 'written') return 'No verified answer'
  if (entry.kind === 'disputed') return 'Disputed archive answer'
  return entry.level === 'official' ? 'Official answer key' : 'Archive answer key (unofficial)'
}
function Explanation({ item }: { item: Item }) {
  const entry = studyKeys[item.id]
  const worked = workedSolutions[item.id]
  const guide = worked || topicGuides[item.path[item.path.length - 1]]
  return (
    <aside className="g-card g-explanation" aria-label="Explanation">
      <div className="g-title"><BookOpen /><h1>Explanation</h1></div>
      <div className="g-study-status">
        <span className="g-study-label">{keyLabel(entry)}</span>
        <strong>{entry?.display || 'Answer unavailable'}</strong>
        {entry?.source && <a href={entry.source} target="_blank" rel="noreferrer">View answer source <ExternalLink /></a>}
      </div>
      {worked ? <h2>Worked solution</h2> : <><h2>Topic guide</h2><p className="g-guide-note">General method, not a worked solution for this question.</p></>}
      {guide && <>
        <div className="g-formula"><ArchiveText text={guide.principle} /></div>
        <ol className="g-study-steps">{guide.steps.map((step,i) => <li key={i}><ArchiveText text={step} /></li>)}</ol>
      </>}
      {!worked && <p className="g-guide-note">A question-specific explanation is pending verification.</p>}
      {entry?.discussion && <a className="g-discussion" href={entry.discussion} target="_blank" rel="noreferrer">Open question discussion <ExternalLink /></a>}
    </aside>
  )
}

type Block =
  | string
  | {
      width: number
      top: number
      height: number
      art: [number, number, number, number] | null
      runs: [number, number, number, number, string, number][]
    }
type Question = {
  type: string
  page?: number
  ref?: string
  textNote?: string
  label?: string
  parts: Block[][]
  path: string[]
}
const bank = { ...data, ...archive } as unknown as Record<string, Question[]>
const papers = Object.keys(bank).sort().reverse()
const topicOverrides = topicOverrideData as Record<string, string[]>
const questionSupplements = questionSupplementData as Record<string, string[]>
const questions = Object.entries(bank).flatMap(([paper, qs]) =>
  qs.map((source, i) => {
    const id = paper + '/' + (source.label || i + 1)
    const supplement = questionSupplements[id]
    const q = supplement
      ? { ...source, parts: [[...source.parts[0], ...supplement], ...source.parts.slice(1)] }
      : source
    return {
      ...q,
      path: topicOverrides[id] || q.path,
      paper,
      no: i + 1,
      number: q.label || String(i + 1),
      id,
      text: q.parts[0]
        .map((part) =>
          typeof part === 'string' ? part : part.runs.map((r) => r[4]).join(' '),
        )
        .join(' '),
    }
  }),
)
type Item = (typeof questions)[number]
const exclusions: Record<string, string> = excluded2027
const excludedReason = (item: Item) => exclusions[item.id]
const exclusionGroups = new Map<string, { total: number; excluded: number }>()
for (const item of questions) {
  for (let depth = 1; depth <= item.path.length; depth++) {
    const key = JSON.stringify(item.path.slice(0, depth))
    const group = exclusionGroups.get(key) ?? { total: 0, excluded: 0 }
    group.total++
    if (excludedReason(item)) group.excluded++
    exclusionGroups.set(key, group)
  }
}
function groupExclusion(path: string[]) {
  const group = exclusionGroups.get(JSON.stringify(path))
  return group && group.excluded === group.total ? group.excluded : 0
}
const order = [
  'Verbal Aptitude',
  'Quantitative Aptitude',
  'Analytical Aptitude',
  'Spatial Aptitude',
  'Engineering Mathematics',
  'Discrete Mathematics',
  'Digital Logic',
  'Computer Organization',
  'C Programming',
  'Data Structures',
  'Algorithms',
  'Theory of Computation',
  'Compiler Design',
  'Operating Systems',
  'Databases',
  'Computer Networks',
  'Programming Languages',
  'Software Engineering',
]
const sorted = [...questions].sort((a, b) => {
  const subject = order.indexOf(a.path[0]) - order.indexOf(b.path[0])
  if (subject) return subject
  const labels = (q: Item) =>
    q.path
      .slice(1)
      .map((t) => (t === 'Vocabulary' || t === 'Antonyms' ? '!' : t))
      .join('/')
  return (
    labels(a).localeCompare(labels(b)) ||
    b.paper.slice(0, 4).localeCompare(a.paper.slice(0, 4)) ||
    a.paper.localeCompare(b.paper) ||
    a.no - b.no
  )
})
// Number questions independently within their full topic path, keeping labels
// stable even when the sidebar is filtered by a search.
const topicNumbers = new Map<string, number>()
const topicCounts = new Map<string, number>()
for (const item of sorted) {
  const path = JSON.stringify(item.path)
  const number = (topicCounts.get(path) ?? 0) + 1
  topicCounts.set(path, number)
  topicNumbers.set(item.id, number)
}
function Tree({
  items,
  depth = 0,
  current,
  readQuestions,
  close,
}: {
  items: Item[]
  depth?: number
  current: Item
  readQuestions: Record<string, boolean>
  close: () => void
}) {
  if (depth === 3)
    return (
      <div className="g-grid g-topic-grid">
        {items.map((item) => {
          const number = topicNumbers.get(item.id)!
          const sourceLabel =
            paperTitle(item.paper) +
            ' · ' +
            (item.number.startsWith('GA-') ? item.number : 'Q' + item.number)
          const isRead = readQuestions[item.id] === true
          const reason = excludedReason(item)
          const showTag = !!reason && !groupExclusion(item.path)
          return (
            <a
              key={item.id}
              href={'#/' + item.id}
              aria-current={current === item ? 'page' : undefined}
              aria-label={
                'Question ' +
                number +
                ', ' +
                sourceLabel +
                (isRead ? ', read' : ', unread') +
                (reason ? ', (excluded)' : '')
              }
              title={
                sourceLabel +
                (reason ? ' (excluded) — ' + reason + ' — ' : ' — ') +
                item.text.slice(0, 200)
              }
              className={[
                isRead ? 'g-read' : '',
                reason ? 'g-excluded' : '',
                showTag ? 'g-excluded-box' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={close}
            >
              {number}
              {showTag && (
                <span className="g-exclusion-box-label">(excluded)</span>
              )}
            </a>
          )
        })}
      </div>
    )
  const groups = new Map<string, Item[]>()
  for (const item of items) {
    const title = item.path[depth]
    if (!groups.has(title)) groups.set(title, [])
    groups.get(title)!.push(item)
  }
  return (
    <>
      {Array.from(groups, ([label, group]) => (
        <details key={label} open>
          <summary>
            <span>
              {label}
              {groupExclusion(group[0].path.slice(0, depth + 1)) > 0 && (
                <span className="g-exclusion-tag"> (excluded)</span>
              )}
            </span>
            <small title="Read / total">{group.filter((item) => readQuestions[item.id]).length}/{group.length}</small>
          </summary>
          <Tree
            items={group}
            depth={depth + 1}
            current={current}
            readQuestions={readQuestions}
            close={close}
          />
        </details>
      ))}
    </>
  )
}
const base = import.meta.env.BASE_URL
const key = 'codecopy.gate.responses.v1'
const readKey = 'codecopy.gate.read.v1'
function readStudyProgress(): Record<string, boolean> {
  try {
    const value = JSON.parse(localStorage.getItem(readKey) || '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch { return {} }
}
const sidebarKey = 'codecopy.gate.sidebar.v1'
function readSidebar(): { width: number | null; hidden: boolean } {
  try {
    const saved = JSON.parse(localStorage.getItem(sidebarKey) || '{}')
    const width =
      typeof saved.width === 'number' && Number.isFinite(saved.width)
        ? saved.width
        : null
    return { width, hidden: saved.hidden === true }
  } catch {
    return { width: null, hidden: false }
  }
}
function read() {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') as Record<
      string,
      string
    >
  } catch {
    return {}
  }
}
function paperTitle(id: string) {
  return (
    id.slice(0, 4) +
    (papers.some((p) => p.slice(0, 4) === id.slice(0, 4) && p.endsWith('-2'))
      ? ' · Set ' + id[5]
      : '')
  )
}
function source(id: string) {
  const year = id.slice(0, 4),
    set = id[5]
  const path =
    year === '2026'
      ? 'QPs/CS' + set
      : year === '2025'
        ? 'CS' + set + '2025'
        : year === '2024'
          ? 'CS' + set + '24S' + (4 + Number(set))
          : 'cs_' + year
  return (
    'https://gate2026.iitg.ac.in/doc/download/' + year + '/' + path + '.pdf'
  )
}
function Gate() {
  const [hash, setHash] = useState(location.hash)
  const [answers, save] = useState(read)
  const [readQuestions, setReadQuestions] = useState(readStudyProgress)
  useEffect(() => {
    try { localStorage.setItem(readKey, JSON.stringify(readQuestions)) } catch {}
  }, [readQuestions])
  const [open, toggle] = useState(false)
  const [query, search] = useState('')
  const [light, theme] = useState(false)
  const [sidebar, setSidebar] = useState(readSidebar)
  const [explanationHidden, setExplanationHidden] = useState(() => {
    try { return localStorage.getItem(explanationStorage) === '1' } catch { return false }
  })
  useEffect(() => { try { localStorage.setItem(explanationStorage, explanationHidden ? '1' : '0') } catch {} }, [explanationHidden])
  const [viewport, setViewport] = useState(window.innerWidth)
  const drag = useRef<{ pointer: number; x: number; width: number } | null>(
    null,
  )
  const minWidth = 260
  const maxWidth = Math.max(
    minWidth,
    Math.min(620, Math.floor(viewport * 0.55)),
  )
  const defaultWidth = Math.max(288, Math.min(360, Math.round(viewport * 0.22)))
  const clampWidth = (width: number) =>
    Math.max(minWidth, Math.min(maxWidth, Math.round(width)))
  const sidebarWidth = clampWidth(sidebar.width ?? defaultWidth)
  function resizeSidebar(width: number) {
    setSidebar((previous) => ({ ...previous, width: clampWidth(width) }))
  }
  useEffect(() => {
    const resize = () => setViewport(window.innerWidth)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(sidebarKey, JSON.stringify(sidebar))
    } catch {}
  }, [sidebar])

  const [, slug, num, mode] = hash.split('/')
  const q =
    questions.find((item) => encodeURI(item.id) === slug + '/' + num) ||
    questions.find((item) => item.id === '2026-1/1')!
  const { id, no, paper } = q
  const value = answers[id] || ''
  const byPaper = mode === 'paper'
  const studyEntry = studyKeys[id]
  const studySelection = studyEntry?.kind === 'choices' ? studyEntry.choices ?? [] : []
  const list = byPaper
    ? questions.filter((item) => item.paper === paper)
    : sorted
  const isRead = readQuestions[id] === true
  const count = list.filter((item) => byPaper ? !!answers[item.id] : readQuestions[item.id] === true).length
  function toggleRead() {
    setReadQuestions(previous => {
      const next = { ...previous }
      if (next[id]) delete next[id]
      else next[id] = true
      return next
    })
  }
  const term = query.toLowerCase().trim()
  const matches = !term
    ? list
    : list.filter((item) =>
        [
          ...item.path,
          item.paper,
          'Q' + item.number,
          item.type,
          item.text,
          excludedReason(item) ? '(excluded)' : '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(term),
      )
  const sequence = matches.includes(q) ? matches : list
  const position = sequence.indexOf(q)
  function go(item: Item) {
    location.hash = '/' + item.id + (byPaper ? '/paper' : '')
    toggle(false)
  }
  useEffect(() => {
    if (!term) {
      const active = document.querySelector('.g-side [aria-current]')
      // Keep manually collapsed branches closed unless they hide the current question.
      for (
        let parent = active?.parentElement;
        parent;
        parent = parent.parentElement
      ) {
        if (parent instanceof HTMLDetailsElement) parent.open = true
        if (parent.classList.contains('g-side')) break
      }
      active?.scrollIntoView({ block: 'nearest' })
    }
  }, [id, byPaper, open, term, sidebar.hidden])
  useEffect(() => {
    const change = (event: HashChangeEvent) => {
      setHash(location.hash)
      if (
        new URL(event.oldURL).hash.endsWith('/paper') ===
        location.hash.endsWith('/paper')
      )
        toggle(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggle(false)
    }
    window.addEventListener('hashchange', change)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  useEffect(() => {
    document.title =
      'GATE CSE ' +
      paperTitle(paper) +
      ' · ' +
      (q.number.startsWith('GA-') ? q.number : 'Q' + q.number) +
      ' | CodeCopy'
  }, [id])
  function answer(v: string) {
    const next = { ...answers, [id]: v }
    save(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {}
  }

  function part(i: number) {
    return (
      <span className="g-content">
        {q.parts[i].map((block, index) => {
          if (typeof block === 'string')
            return (
              <span
                key={index}
                className={
                  /#include|int main|printf\(|while\s*\(/.test(block)
                    ? 'g-code'
                    : ''
                }
              >
                {q.ref ? <ArchiveText text={block} /> : block}
              </span>
            )
          const { width, top, height, runs, art } = block
          return (
            <span key={index} className="g-math">
              <svg
                viewBox={[-2, top - 2, width + 5, height + 5].join(' ')}
                style={{ width: (width + 5) / 33 + 'em' }}
                xmlns="http://www.w3.org/2000/svg"
              >
                {art && (
                  <image
                    href={
                      base + 'figures/' + paper + '-' + no + '-' + i + '.webp'
                    }
                    x={art[0]}
                    y={art[1]}
                    width={art[2]}
                    height={art[3]}
                    aria-label={'Diagram for question ' + no}
                  />
                )}
                {runs.map(([x, y, size, length, t, font], j) => (
                  <text
                    key={j}
                    x={x}
                    y={y}
                    fontSize={size}
                    fontFamily={
                      font === 2 ? 'monospace' : 'Times New Roman, serif'
                    }
                    fontWeight={font === 1 ? 700 : 400}
                    textLength={length > 0 ? length : undefined}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {t}
                  </text>
                ))}
              </svg>
            </span>
          )
        })}
      </span>
    )
  }
  return (
    <div
      className={
        'app gate' +
        (light ? ' light' : '') +
        (sidebar.hidden ? ' g-sidebar-hidden' : '')
      }
      style={{ '--g-side-width': sidebarWidth + 'px' } as CSSProperties}
    >
      <header>
        <button
          className="g-desktop-toggle"
          aria-label={sidebar.hidden ? 'Show sidebar' : 'Hide sidebar'}
          title={sidebar.hidden ? 'Show sidebar' : 'Hide sidebar'}
          aria-controls="gate-sidebar"
          aria-expanded={!sidebar.hidden}
          onClick={() =>
            setSidebar((previous) => ({
              ...previous,
              hidden: !previous.hidden,
            }))
          }
        >
          {sidebar.hidden ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
        <button
          className="g-menu"
          aria-label="Questions"
          aria-controls="gate-sidebar"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <a className="brand" href={base}>
          <CodeXml />
          CodeCopy
        </a>
        <span className="caption">Previous Year Questions</span>
        <strong>
          <GraduationCap /> GATE CSE
        </strong>
        <button aria-label="Toggle theme" onClick={() => theme(!light)}>
          {light ? <Moon /> : <Sun />}
        </button>
      </header>
      {open && (
        <button
          className="g-shade"
          aria-label="Close questions"
          onClick={() => toggle(false)}
        />
      )}
      <div id="gate-sidebar" className={'g-side' + (open ? ' show' : '')}>
        <div className="g-tabs">
          <button
            aria-pressed={!byPaper}
            onClick={() => {
              search('')
              location.hash = '/' + id
            }}
          >
            By topic
          </button>
          <button
            aria-pressed={byPaper}
            onClick={() => {
              search('')
              location.hash = '/' + id + '/paper'
            }}
          >
            By paper
          </button>
        </div>
        {byPaper && (
          <select
            aria-label="Question paper"
            value={paper}
            onChange={(e) => {
              search('')
              go(questions.find((item) => item.paper === e.target.value)!)
            }}
          >
            {papers.map((k) => (
              <option key={k} value={k}>
                {paperTitle(k)}
              </option>
            ))}
          </select>
        )}
        <div className="g-search">
          <Search />
          <input
            type="search"
            placeholder={
              byPaper ? 'Search this paper' : 'Search topics or questions'
            }
            aria-label={
              byPaper ? 'Search this paper' : 'Search topics or questions'
            }
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <div className="g-progress" aria-live="polite">
          {count} of {list.length} {byPaper ? 'attempted' : 'read'}
        </div>
        <progress max={list.length} value={count} />

        {byPaper ? (
          <div className={'g-grid' + (q.ref ? ' archive-grid' : '')}>
            {matches.map((item) => (
              <a
                key={item.id}
                href={'#/' + item.id + '/paper'}
                onClick={() => toggle(false)}
                aria-current={item === q ? 'page' : undefined}
                className={[
                  answers[item.id] ? 'done' : '',
                  excludedReason(item) ? 'g-excluded g-excluded-box' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                title={
                  (excludedReason(item)
                    ? '(excluded) — ' + excludedReason(item) + ' — '
                    : '') + item.text.slice(0, 180)
                }
              >
                {item.number}
                {excludedReason(item) && (
                  <span className="g-exclusion-box-label">(excluded)</span>
                )}
              </a>
            ))}
          </div>
        ) : (
          <div className="g-tree" key={term}>
            <Tree
              items={matches}
              current={q}
              readQuestions={readQuestions}
              close={() => toggle(false)}
            />
          </div>
        )}
        {!matches.length && <p>No matching questions</p>}
        <a
          className="g-archive"
          href="https://gate2026.iitg.ac.in/download.html"
          target="_blank"
          rel="noreferrer"
        >
          Official papers <ExternalLink />
        </a>
      </div>
      {!sidebar.hidden && (
        <div
          className="g-sidebar-resizer"
          role="separator"
          tabIndex={0}
          aria-label="Resize sidebar"
          aria-orientation="vertical"
          aria-controls="gate-sidebar"
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          aria-valuenow={sidebarWidth}
          title="Drag to resize; double-click to reset"
          onPointerDown={(event) => {
            if (event.button !== 0) return
            event.preventDefault()
            drag.current = {
              pointer: event.pointerId,
              x: event.clientX,
              width: sidebarWidth,
            }
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            const start = drag.current
            if (start?.pointer === event.pointerId)
              resizeSidebar(start.width + event.clientX - start.x)
          }}
          onPointerUp={(event) => {
            drag.current = null
            if (event.currentTarget.hasPointerCapture(event.pointerId))
              event.currentTarget.releasePointerCapture(event.pointerId)
          }}
          onPointerCancel={() => {
            drag.current = null
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          onDoubleClick={() =>
            setSidebar((previous) => ({ ...previous, width: null }))
          }
          onKeyDown={(event) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
              return
            event.preventDefault()
            resizeSidebar(
              event.key === 'Home'
                ? minWidth
                : event.key === 'End'
                  ? maxWidth
                  : sidebarWidth + (event.key === 'ArrowLeft' ? -24 : 24),
            )
          }}
        />
      )}
      <div className="g-main" key={id}>
        <div className="g-crumb">
          {q.path.join('  /  ')}
          <a
            href={
              q.ref
                ? q.ref.startsWith('CS-')
                  ? 'https://gate.nlplug.com/q/' + q.ref + '/'
                  : 'https://gateoverflow.in/' + q.ref
                : source(paper) + '#page=' + q.page
            }
            target="_blank"
            rel="noreferrer"
          >
            {q.ref ? 'Source' : 'Paper'} <ExternalLink />
          </a>
          {!byPaper && <button className="g-explanation-toggle" aria-label={explanationHidden ? 'Show explanation' : 'Hide explanation'} aria-expanded={!explanationHidden} onClick={() => setExplanationHidden(!explanationHidden)}>
            {explanationHidden ? <PanelRightOpen /> : <PanelRightClose />} Explanation
          </button>}
        </div>
        <div className={'g-study-layout' + (!byPaper && !explanationHidden ? ' has-explanation' : '')}>
        <div className="g-panels">
          <section className="g-card">
            <div className="g-title">
              <BookOpen />
              <h1>
                Question {q.number}
                {excludedReason(q) && (
                  <span className="g-exclusion-tag" title={excludedReason(q)}>
                    {' '}
                    (excluded)
                  </span>
                )}
              </h1>
            </div>
            <div className="g-meta">
              {paperTitle(paper)} · {q.type}
              {!q.ref &&
                (no <= 5 || (no >= 11 && no <= 35)
                  ? ' · 1 mark'
                  : ' · 2 marks')}
            </div>
            <div className="g-body">
              {part(0)}
              {q.textNote && <p className="g-meta">{q.textNote}</p>}
              {excludedReason(q) && (
                <p className="g-exclusion-note">
                  {excludedReason(q)}{' '}
                  <a
                    href="https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf"
                    target="_blank"
                    rel="noreferrer"
                  >
                    2027 syllabus
                  </a>
                </p>
              )}
            </div>
          </section>
          <section className="g-card">
            <div className="g-title">
              <ListChecks />
              <h1>{q.parts.length === 1 ? (byPaper ? 'Your answer' : 'Answer') : 'Options'}</h1>
            </div>
            <div className="g-meta">
              {!byPaper ? keyLabel(studyEntry) : q.type === 'Written'
                ? 'Write your response below'
                : q.type === 'NAT'
                  ? 'Enter a numerical answer'
                  : q.type === 'MSQ'
                    ? 'Select one or more options'
                    : 'Select one option'}
            </div>
            <div className="g-body">
              {!byPaper && <div className="g-answer-summary">{studyEntry?.display || 'No verified answer available'}</div>}
              {!byPaper && (q.type === 'Written' || q.type === 'NAT') ? null : q.type === 'Written' ? (
                <textarea
                  className="archive-answer"
                  aria-label="Written answer"
                  rows={10}
                  placeholder="Write your answer…"
                  value={value}
                  onChange={(e) => answer(e.target.value)}
                />
              ) : q.type === 'NAT' ? (
                <input
                  className="g-num"
                  type="number"
                  step="any"
                  aria-label="Numerical answer"
                  placeholder="Enter a number"
                  value={value}
                  onChange={(e) => answer(e.target.value)}
                />
              ) : (
                'ABCDEFGH'
                  .slice(0, q.parts.length - 1)
                  .split('')
                  .map((letter, i) => {
                    const on = byPaper ? value.includes(letter) : studySelection.includes(letter)
                    return (
                      <button
                        key={letter}
                        className={'g-option'+(!byPaper && on ? ' g-study-correct' : '')}
                        aria-pressed={on}
                        aria-disabled={!byPaper}
                        onClick={(event) => {
                          if (!byPaper) return
                          const selection = window.getSelection()
                          if (
                            selection &&
                            !selection.isCollapsed &&
                            event.currentTarget.contains(selection.anchorNode)
                          )
                            return
                          answer(
                            q.type === 'MCQ'
                              ? letter
                              : on
                                ? value.replace(letter, '')
                                : value + letter,
                          )
                        }}
                      >
                        <b>{letter}</b>
                        {part(i + 1)}
                        {!byPaper && on && <Check className="g-correct-check" aria-label="Accepted option" />}
                      </button>
                    )
                  })
              )}
            </div>
            <div className="g-actions">
              {!byPaper && <button type="button" className={'g-mark-read' + (isRead ? ' is-read' : '')} aria-pressed={isRead} title={isRead ? 'Click to mark as unread' : 'Mark this question as read'} onClick={toggleRead}>
                <Check aria-hidden="true" /> {isRead ? 'Marked as read' : 'Mark as read'}
              </button>}
              {byPaper && <button disabled={!value} onClick={() => answer('')}>
                <RotateCcw />
                Clear
              </button>}
              <button
                aria-label="Previous question"
                disabled={position === 0}
                onClick={() => go(sequence[position - 1])}
              >
                <ChevronLeft />
              </button>
              <button
                disabled={position === sequence.length - 1}
                onClick={() => go(sequence[position + 1])}
              >
                Next <ArrowRight />
              </button>
            </div>
          </section>
        </div>
        {!byPaper && !explanationHidden && <Explanation item={q} />}
        </div>
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<Gate />)
