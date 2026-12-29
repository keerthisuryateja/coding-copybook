import { useEffect, useState } from 'react'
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
} from 'lucide-react'
import '@fontsource-variable/geist'
import './style.css'
import './gate.css'
import data from './gate.json'
import archive from './history.json'
import { ArchiveText } from './ArchiveText'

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
const questions = Object.entries(bank).flatMap(([paper, qs]) =>
  qs.map((q, i) => ({
    ...q,
    paper,
    no: i + 1,
    number: q.label || String(i + 1),
    id: paper + '/' + (q.label || i + 1),
    text: q.parts[0]
      .map((part) =>
        typeof part === 'string' ? part : part.runs.map((r) => r[4]).join(' '),
      )
      .join(' '),
  })),
)
type Item = (typeof questions)[number]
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
function Branch({
  label,
  expanded,
  group,
  children,
}: {
  label: string
  expanded: boolean
  group: Item[]
  children: React.ReactNode
}) {
  const [visible, set] = useState(expanded)
  return (
    <details open={visible} onToggle={(e) => set(e.currentTarget.open)}>
      <summary>
        <span>{label}</span>
        <small>{group.length}</small>
      </summary>
      {visible && children}
    </details>
  )
}
function Tree({
  items,
  depth = 0,
  current,
  all,
  answers,
  close,
}: {
  items: Item[]
  depth?: number
  current: Item
  all: boolean
  answers: Record<string, string>
  close: () => void
}) {
  if (depth === 3)
    return (
      <>
        {items.map((item) => (
          <a
            key={item.id}
            href={'#/' + item.id}
            aria-current={current === item ? 'page' : undefined}
            title={item.text.slice(0, 180)}
            onClick={close}
          >
            {paperTitle(item.paper)} ·{' '}
            {item.number.startsWith('GA-') ? item.number : 'Q' + item.number}
            {answers[item.id] && <span>✓</span>}
          </a>
        ))}
      </>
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
        <Branch
          key={label}
          label={label}
          group={group}
          expanded={all || group.includes(current)}
        >
          <Tree
            items={group}
            depth={depth + 1}
            current={current}
            all={all}
            answers={answers}
            close={close}
          />
        </Branch>
      ))}
    </>
  )
}
const base = import.meta.env.BASE_URL
const key = 'codecopy.gate.responses.v1'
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
  const [open, toggle] = useState(false)
  const [query, search] = useState('')
  const [light, theme] = useState(false)

  const [, slug, num, mode] = hash.split('/')
  const q =
    questions.find((item) => encodeURI(item.id) === slug + '/' + num) ||
    questions.find((item) => item.id === '2026-1/1')!
  const { id, no, paper } = q
  const value = answers[id] || ''
  const byPaper = mode === 'paper'
  const list = byPaper
    ? questions.filter((item) => item.paper === paper)
    : sorted
  const count = list.filter((item) => answers[item.id]).length
  const term = query.toLowerCase().trim()
  const matches = !term
    ? list
    : list.filter((item) =>
        [...item.path, item.paper, 'Q' + item.number, item.type, item.text]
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
    if (!term)
      document
        .querySelector('.g-side [aria-current]')
        ?.scrollIntoView({ block: 'nearest' })
  }, [id, byPaper, open, term])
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
    <div className={'app gate' + (light ? ' light' : '')}>
      <header>
        <button
          className="g-menu"
          aria-label="Questions"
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
      <div className={'g-side' + (open ? ' show' : '')}>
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
        <div className="g-progress">
          {count} of {list.length} attempted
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
                className={answers[item.id] ? 'done' : ''}
                title={item.text.slice(0, 180)}
              >
                {item.number}
              </a>
            ))}
          </div>
        ) : (
          <div className="g-tree" key={id + term}>
            <Tree
              items={matches}
              current={q}
              all={!!term}
              answers={answers}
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
        </div>
        <div className="g-panels">
          <section className="g-card">
            <div className="g-title">
              <BookOpen />
              <h1>Question {q.number}</h1>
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
            </div>
          </section>
          <section className="g-card">
            <div className="g-title">
              <ListChecks />
              <h1>{q.parts.length === 1 ? 'Your answer' : 'Options'}</h1>
            </div>
            <div className="g-meta">
              {q.type === 'Written'
                ? 'Write your response below'
                : q.type === 'NAT'
                  ? 'Enter a numerical answer'
                  : q.type === 'MSQ'
                    ? 'Select one or more options'
                    : 'Select one option'}
            </div>
            <div className="g-body">
              {q.type === 'Written' ? (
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
                    const on = value.includes(letter)
                    return (
                      <button
                        key={letter}
                        className="g-option"
                        aria-pressed={on}
                        onClick={(event) => {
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
                      </button>
                    )
                  })
              )}
            </div>
            <div className="g-actions">
              <button disabled={!value} onClick={() => answer('')}>
                <RotateCcw />
                Clear
              </button>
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
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<Gate />)
