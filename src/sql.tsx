import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  CodeXml,
  Database,
  Menu,
  PanelLeft,
  Sun,
  Moon,
  Search,
  ListChecks,
  BookOpen,
  ChevronLeft,
  ArrowRight,
  Check,
} from 'lucide-react'
import '@fontsource-variable/geist'
import './style.css'
import './gate.css'
import './sql.css'
import bank from './sql-bank.txt?raw'

const modes = ['Concepts', 'Code MCQs', 'Fill in the blanks']
type Item = {
  group: string
  topic: string
  id: string
  mode: string
  prompt: string
  code: string
  key: string
  options: string[]
  why: string
}
const items: Item[] = []
let group = '',
  topic = '',
  index = 0
// Each topic has triples of concept, output prediction and completion questions.
for (const line of bank.trim().split(/\r?\n/)) {
  if (line.startsWith('#')) {
    group = line.slice(1)
    continue
  }
  if (line.startsWith('@')) {
    topic = line.slice(1)
    index = 0
    continue
  }
  const [task, key, b, c, d, why] = line.split('|')
  const kind = index % 3
  const [prompt, code = ''] =
    kind === 1 ? ['What is the result of this SQL?', task] : task.split('~')
  const id = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + ++index
  const options = [key, b, c, d]
  let seed = Array.from(task).reduce(
    (s, c) => (Math.imul(s, 31) + c.charCodeAt(0)) | 0,
    7,
  )
  for (let i = 3; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor((seed / 4294967296) * (i + 1))
    ;[options[i], options[j]] = [options[j], options[i]]
  }
  items.push({
    group,
    topic,
    id,
    mode: modes[kind],
    prompt,
    code,
    key,
    options,
    why,
  })
}
function read(key: string) {
  try {
    return localStorage.getItem('sql:' + key) || ''
  } catch {
    return ''
  }
}
function save(key: string, v: string) {
  try {
    localStorage.setItem('sql:' + key, v)
  } catch {}
}
function loadAnswers(): Record<string, string> {
  try {
    return JSON.parse(read('answers')) || {}
  } catch {
    return {}
  }
}
function current() {
  return (
    items.find((x) => x.id === (location.hash.slice(1) || read('last'))) ||
    items[0]
  )
}
function App() {
  const [q, setQ] = useState(current)
  const [answers, setAnswers] = useState(loadAnswers)
  const [light, theme] = useState(read('theme') === 'light')
  const [open, show] = useState(false),
    [hidden, hide] = useState(false)
  const [term, search] = useState(''),
    [byType, groupByType] = useState(false)
  const [examOnly, setExamOnly] = useState(false)
  const [filter, filterBy] = useState('')
  const [draft, type] = useState('')
  const result = answers[q.id],
    correct = result === q.key
  const matched = items.filter(
    (x) =>
      (!examOnly || x.group === 'Exam practice') &&
      (!filter || filter === x.mode) &&
      [x.group, x.topic, x.mode, x.prompt, x.code]
        .join(' ')
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  )
  const pos = matched.indexOf(q)
  function go(x: Item) {
    location.hash = x.id
    show(false)
  }
  useEffect(() => {
    function change() {
      const next = current()
      filterBy(old => old && old !== next.mode ? "" : old)
      if (next.group !== 'Exam practice') setExamOnly(false)
      setQ(next)
      show(false)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    save('last', q.id)
    type('')
    const a = document.querySelector('.g-tree [aria-current]')
    for (let el = a?.parentElement; el; el = el.parentElement)
      if (el instanceof HTMLDetailsElement) el.open = true
    a?.scrollIntoView({ block: 'nearest' })
  }, [q, byType, filter, term, open, hidden])
  function answer(v: string) {
    const next = { ...answers, [q.id]: v }
    setAnswers(next)
    save('answers', JSON.stringify(next))
    type('')
  }
  function tally(xs: Item[]) {
    return xs.filter((x) => answers[x.id] === x.key).length
  }
  function tree(xs: Item[], level = 0): React.ReactNode {
    if (level === 2)
      return (
        <div className="g-grid g-topic-grid">
          {xs.map((x, i) => (
            <a
              key={x.id}
              href={'#' + x.id}
              onClick={() => show(false)}
              title={x.mode + ' · ' + x.prompt}
              className={
                answers[x.id] === x.key ? 'g-read' : answers[x.id] ? 'miss' : ''
              }
              aria-current={q === x ? 'page' : undefined}
            >
              {i + 1}
            </a>
          ))}
        </div>
      )
    const field = level === 1 ? 'topic' : byType ? 'mode' : 'group'
    return [...new Set(xs.map((x) => x[field]))].map((name) => {
      const sub = xs.filter((x) => x[field] === name)
      return (
        <details key={name} open>
          <summary>
            {name}
            <small>
              {tally(sub)}/{sub.length}
            </small>
          </summary>
          {tree(sub, level + 1)}
        </details>
      )
    })
  }
  const blank = q.mode === modes[2]
  return (
    <div
      className={
        'app gate sql' +
        (light ? ' light' : '') +
        (hidden ? ' g-sidebar-hidden' : '')
      }
    >
      <header>
        <button
          className="g-desktop-toggle"
          aria-label="Toggle topics"
          onClick={() => hide(!hidden)}
        >
          <PanelLeft />
        </button>
        <button
          className="g-menu"
          aria-label="Topics"
          onClick={() => show(!open)}
        >
          <Menu />
        </button>
        <a className="brand" href="../">
          <CodeXml />
          CodeCopy
        </a>
        <span className="caption">SQL Practice</span>
        <strong>
          <Database />
          SQL
        </strong>
        <button
          aria-label="Toggle theme"
          onClick={() => {
            theme(!light)
            save('theme', light ? 'dark' : 'light')
          }}
        >
          {light ? <Moon /> : <Sun />}
        </button>
      </header>
      {open && (
        <button
          className="g-shade"
          aria-label="Close topics"
          onClick={() => show(false)}
        />
      )}
      <div className={'g-side' + (open ? ' show' : '')}>
        <div className="g-tabs">
          {['By topic', 'By type'].map((name, i) => (
            <button
              key={name}
              aria-pressed={byType === !!i}
              onClick={() => groupByType(!!i)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="g-search">
          <Search />
          <input
            type="search"
            placeholder="Search topics or questions"
            aria-label="Search"
            value={term}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <button className="exam-toggle" aria-pressed={examOnly} onClick={() => {
          setExamOnly(!examOnly)
          search('')
          if (!examOnly && q.group !== 'Exam practice') {
            go(items.find(x => x.group === 'Exam practice' && (!filter || x.mode === filter))!)
          }
        }}>Exam practice only</button>
        <div className="g-progress">
          {tally(matched)} of {matched.length} solved
        </div>
        <progress max={matched.length || 1} value={tally(matched)} />
        <div className="g-tree" key={String(byType) + filter + term}>
          {matched.length ? tree(matched) : 'No matching questions'}
        </div>
        <a className="g-archive" href="../gate-pyqs/">
          GATE CSE <ArrowRight />
        </a>
      </div>
      <div className="g-main" key={q.id}>
        <div className="g-crumb">
          SQL / {q.group} / {q.topic}
          <a href="../">
            All problems <ArrowRight />
          </a>
        </div>
        <div className="g-tabs formats">
          {['', ...modes].map((m) => (
            <button
              key={m}
              aria-pressed={filter === m}
              onClick={() => {
                filterBy(m)
                search('')
                if (m && m !== q.mode)
                  go(items.find((x) => x.topic === q.topic && x.mode === m)!)
              }}
            >
              {m || 'All'}
            </button>
          ))}
        </div>
        <div className="g-panels">
          <section className="g-card">
            <div className="g-title">
              <BookOpen />
              <h1>{q.topic}</h1>
            </div>
            <div className="g-meta">
              {q.mode} · PostgreSQL{' '}
              {pos >= 0 && ' · ' + (pos + 1) + ' of ' + matched.length}
            </div>
            <div className="g-body">
              {q.prompt}
              {q.code && (
                <pre>
                  {q.code
                    .replace(/; /g, ';\n')
                    .replace(
                      / (FROM \(VALUES|WHERE |GROUP BY |ORDER BY |LIMIT )/g,
                      '\n$1',
                    )
                    .replace('___', result ? q.key : '_____')}
                </pre>
              )}
              {blank && !result && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const v = draft.trim().replace(/\s+/g, ' ')
                    if (v)
                      answer(
                        v.toUpperCase() === q.key.toUpperCase() ? q.key : v,
                      )
                  }}
                >
                  <input
                    className="g-num"
                    aria-label="Missing SQL"
                    placeholder="Type the missing SQL"
                    value={draft}
                    onChange={(e) => type(e.target.value)}
                  />
                  <button disabled={!draft.trim()}>Check</button>
                </form>
              )}
              {result && (
                <div role="status" className="g-study-status">
                  <strong
                    style={{ color: correct ? 'var(--green)' : 'var(--red)' }}
                  >
                    {correct ? 'Correct' : 'Your answer: ' + result}
                  </strong>
                  {!correct && <b>Answer: {q.key}</b>}
                  {q.why}
                </div>
              )}
            </div>
            <div className="g-actions">
              <button disabled={pos <= 0} onClick={() => go(matched[pos - 1])}>
                <ChevronLeft />
                Previous
              </button>
              {result && <button onClick={() => answer('')}>Retry</button>}
              <button
                disabled={!matched[pos + 1]}
                onClick={() => go(matched[pos + 1])}
              >
                {pos < 0 ? 'First match' : 'Next'}
                <ArrowRight />
              </button>
            </div>
          </section>
          <section className="g-card">
            <div className="g-title">
              <ListChecks />
              <h1>Options</h1>
            </div>
            <div className="g-meta">
              {blank ? 'Choose or type one option' : 'Choose one answer'}
            </div>
            <div className="g-body">
              {q.options.map((v, i) => (
                <button
                  disabled={!!result}
                  className={
                    'g-option ' +
                    (result && v === q.key
                      ? 'g-study-correct'
                      : result === v
                        ? 'miss'
                        : '')
                  }
                  key={v}
                  onClick={() => answer(v)}
                >
                  <b>{'ABCD'[i]}</b>
                  {v}
                  {result && v === q.key && (
                    <Check className="g-correct-check" />
                  )}
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
