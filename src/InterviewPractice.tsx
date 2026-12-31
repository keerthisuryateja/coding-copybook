import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  CodeXml,
  MessagesSquare,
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
import './interview.css'

type Item = {
  group: string
  topic: string
  id: string
  prompt: string
  key: string
  options: string[]
  why: string
  starter?: string
  follow?: string
}
export function renderInterview(bank: string, confidence = false) {
  const prefix = confidence ? 'confidence:' : 'interview:'
  const items: Item[] = []
  let group = '',
    topic = '',
    index = 0
  // Each row starts with the prompt and the sample answer, followed by three alternatives.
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
    const [task, key, b, c, d, why, starter, follow] = line.split('|')
    const prompt = task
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
      prompt,
      key,
      options,
      why,
      starter,
      follow,
    })
  }
  function read(key: string) {
    try {
      return localStorage.getItem(prefix + key) || ''
    } catch {
      return ''
    }
  }
  function save(key: string, v: string) {
    try {
      localStorage.setItem(prefix + key, v)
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
    const [term, search] = useState('')
    const [study, setStudy] = useState(true)
    const [choice, pick] = useState('')
    const creative = confidence || q.group === 'Unexpected interview questions'
    const visible = study || !!choice
    const matched = items.filter((x) =>
      [x.group, x.topic, x.prompt]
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
        setQ(next)
        show(false)
      }
      window.addEventListener('hashchange', change)
      return () => window.removeEventListener('hashchange', change)
    }, [])
    useEffect(() => {
      save('last', q.id)
      pick('')
      const a = document.querySelector('.g-tree [aria-current]')
      for (let el = a?.parentElement; el; el = el.parentElement)
        if (el instanceof HTMLDetailsElement) el.open = true
      a?.scrollIntoView({ block: 'nearest' })
    }, [q, term, open, hidden])
    function mark(done: boolean) {
      const next = { ...answers }
      if (done) next[q.id] = 'read'
      else delete next[q.id]
      setAnswers(next)
      save('answers', JSON.stringify(next))
    }
    function tally(xs: Item[]) {
      return xs.filter((x) => answers[x.id]).length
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
                title={x.prompt}
                className={answers[x.id] ? 'g-read' : ''}
                aria-current={q === x ? 'page' : undefined}
              >
                {i + 1}
              </a>
            ))}
          </div>
        )
      const field = level === 1 ? 'topic' : 'group'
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
    const letter = 'ABCD'[q.options.indexOf(q.key)]
    return (
      <div
        className={
          'app gate interview' +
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
          <span className="caption">
            {confidence ? 'Speaking practice' : 'Interview Questions'}
          </span>
          <strong>
            <MessagesSquare />
            {confidence ? 'Confidence' : 'Interviews'}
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
          <div className="g-progress">
            {tally(matched)} of {matched.length} read
          </div>
          <progress max={matched.length || 1} value={tally(matched)} />
          <div className="g-tree" key={term}>
            {matched.length ? tree(matched) : 'No matching questions'}
          </div>
          <a
            className="g-archive"
            href={confidence ? '../interview-questions/' : '../confidence/'}
          >
            {confidence ? 'Interview questions' : 'Confidence practice'}{' '}
            <ArrowRight />
          </a>
          {!confidence && (
            <div>
              <a className="g-archive" href="../gate-pyqs/">
                GATE CSE <ArrowRight />
              </a>
            </div>
          )}
        </div>
        <div className="g-main" key={q.id}>
          <div className="g-crumb">
            {q.group} / {q.topic}
            <a href="../">
              All problems <ArrowRight />
            </a>
          </div>
          <div className="g-tabs formats">
            {['Study', 'Practice'].map((m, i) => (
              <button
                key={m}
                aria-pressed={study === (i === 0)}
                onClick={() => {
                  setStudy(!i)
                  pick('')
                }}
              >
                {m}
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
                {pos < 0
                  ? 'Outside search results'
                  : 'Question ' + (pos + 1) + ' of ' + matched.length}
              </div>
              <div className="g-body">
                <h2>{q.prompt}</h2>
                {visible ? (
                  <div role="status" className="g-study-status">
                    <strong>
                      {choice && choice !== q.key
                        ? 'You chose ' +
                          'ABCD'[q.options.indexOf(choice)] +
                          '. '
                        : ''}
                      {creative ? 'Sample answer' : 'Recommended answer'} ·{' '}
                      {letter}
                    </strong>
                    <div>{q.key}</div>
                    <b>Why this works</b>
                    <div>{q.why}</div>
                    {q.starter && (
                      <>
                        <b>Try it in your own words</b>
                        <div className="starter">{q.starter}</div>
                      </>
                    )}
                    {q.follow && (
                      <>
                        <b>Follow-up</b>
                        <div>{q.follow}</div>
                      </>
                    )}
                  </div>
                ) : (
                  <p>
                    Choose the strongest response to reveal the sample answer.
                  </p>
                )}
                <p className="g-guide-note">
                  {confidence
                    ? 'Say your answer aloud. Use only details you know are true.'
                    : 'Use your own experiences and adapt the wording to your situation.'}
                </p>
              </div>
              <div className="g-actions">
                <button
                  disabled={pos <= 0}
                  onClick={() => go(matched[pos - 1])}
                >
                  <ChevronLeft />
                  Previous
                </button>
                <button
                  className={'g-mark-read' + (answers[q.id] ? ' is-read' : '')}
                  aria-pressed={!!answers[q.id]}
                  onClick={() => mark(!answers[q.id])}
                >
                  {answers[q.id] ? 'Read ✓' : 'Mark read'}
                </button>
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
                <h1>Responses</h1>
              </div>
              <div className="g-meta">
                {study
                  ? creative
                    ? 'One possible response highlighted'
                    : 'Recommended response highlighted'
                  : 'Choose one response'}
              </div>
              <div className="g-body">
                {q.options.map((v, i) => (
                  <button
                    key={v}
                    disabled={visible}
                    onClick={() => pick(v)}
                    className={
                      'g-option ' +
                      (visible && q.key === v
                        ? 'g-study-correct'
                        : choice === v
                          ? 'miss'
                          : '')
                    }
                  >
                    <b>{'ABCD'[i]}</b>
                    {v}
                    {visible && q.key === v && (
                      <Check
                        className="g-correct-check"
                        aria-label={creative ? 'Sample answer' : 'Recommended'}
                      />
                    )}
                  </button>
                ))}
                {choice && (
                  <button className="retry" onClick={() => pick('')}>
                    Try again
                  </button>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    )
  }
  createRoot(document.getElementById('root')!).render(<App />)
}
