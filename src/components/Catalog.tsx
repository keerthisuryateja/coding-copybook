import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import {
  ArrowRight,
  ChevronRight,
  CodeXml,
  Search,
  Settings,
  CheckCircle2,
  Circle,
  CircleDashed,
  X,
} from 'lucide-react'
import {
  languages,
  blind75,
  basic,
  cognizant,
  cognizantPrograms,
  isCollection,
  starters,
  programs,
  approaches,
  progressKey,
  type Problem,
} from '../library'
import type { State } from '../practice'
import { Logo } from './Navigation'
import './catalog.css'

const ordered = languages.flatMap(programs)
export type Filters = {
  language: string
  query: string
  category: string
  status: string
  difficulty: string
  top: boolean
  method: string
  scroll: number
}
export function Catalog({
  state,
  update,
  current,
  settings,
  filters,
  initialQuery,
  companyPractice = false,
}: {
  state: State
  update: (changes: Partial<State>) => void
  current: Problem
  settings: () => void
  filters: RefObject<Filters>
  initialQuery?: string
  companyPractice?: boolean
}) {
  const [language, setLanguage] = useState(
    companyPractice || initialQuery ? '' : filters.current.language,
  )
  const [query, setQuery] = useState(companyPractice ? '' : initialQuery ?? filters.current.query)
  const [category, setCategory] = useState(
    companyPractice || initialQuery ? '' : filters.current.category,
  )
  const [status, setStatus] = useState(
    companyPractice || initialQuery ? '' : filters.current.status,
  )
  const [method, setMethod] = useState(
    companyPractice || initialQuery ? '' : filters.current.method,
  )
  const [difficulty, setDifficulty] = useState(
    companyPractice || initialQuery ? '' : filters.current.difficulty,
  )
  const [top, setTop] = useState(companyPractice || initialQuery ? false : filters.current.top)
  const isBasic = language === basic
  const showDifficulty = isBasic || companyPractice || language === cognizant
  const main = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = main.current!
    el.scrollTop = initialQuery ? 0 : filters.current.scroll
    return () => {
      filters.current = {
        language,
        query,
        category,
        status,
        method,
        difficulty,
        top,
        scroll: el.scrollTop,
      }
    }
  }, [
    language,
    query,
    category,
    status,
    method,
    difficulty,
    top,
    filters,
    initialQuery,
  ])
  const pool = (companyPractice ? cognizantPrograms : ordered).filter((p) =>
    isCollection(language)
      ? p.category === language
      : !language || p.language === language,
  )
  const topic = (p: Problem) =>
    isCollection(p.category) ? p.subcategory : p.category
  function getStatus(p: Problem) {
    const keys = approaches(p).map((a) => progressKey(p, a.id))
    if (keys.some((k) => state.completed.includes(k))) return 'Completed'
    if (keys.some((k) => state.progress[k]?.copies.some((c) => c?.text)))
      return 'In progress'
    return 'Not started'
  }
  const done = starters.filter((p) => getStatus(p) === 'Completed').length
  function resetStarters() {
    if (
      !window.confirm('Clear saved copies and completion for the Basic Top 15?')
    )
      return
    const ids = new Set(starters.map((p) => p.id))
    const progress = { ...state.progress }
    for (const id of ids) delete progress[id]
    update({
      progress,
      completed: state.completed.filter((id) => !ids.has(id)),
    })
  }
  const results = (top ? starters : pool).filter(
    (p) =>
      (!category || category === topic(p)) &&
      (!status || status === getStatus(p)) &&
      (!difficulty || difficulty === p.difficulty) &&
      (!method || approaches(p).some((a) => a.name.startsWith(method))) &&
      [
        p.title,
        p.category,
        p.subcategory,
        p.category === blind75 ? 'NeetCode 75' : '',
        p.language,
        ...approaches(p).map((a) => a.name),
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  function reset() {
    setQuery('')
    setCategory('')
    setStatus('')
    setLanguage('')
    setMethod('')
    setDifficulty('')
    setTop(false)
  }
  const target = companyPractice ? results.find((p) => getStatus(p) !== 'Completed') ?? results[0] : isBasic
    ? results.includes(current)
      ? current
      : results[0]
    : current
  const resume = companyPractice ? !!target && getStatus(target) !== 'Not started' : isBasic
    ? target && getStatus(target) !== 'Not started'
    : !!Object.keys(state.progress).length
  return (
    <>
      <header className="catalog-head">
        <a className="brand" href="#/roadmap">
          <CodeXml />
          CodeCopy
        </a>
        <span className="caption">{companyPractice ? cognizant : "All problems"}</span>
        <a className="gate-link" href="./gate-pyqs/">GATE CSE</a>
        <a className="gate-link" href="./tg-eapcet/">TG EAPCET</a>
        <a className="gate-link" href="./sql/">SQL Quiz</a>
        <a className="gate-link" href="./interview-questions/">Interviews</a>
        <a className="gate-link" href="./confidence/">Confidence</a>
        <button className="settings" aria-label="Settings" onClick={settings}>
          <Settings />
        </button>
      </header>
      <main className="catalog" ref={main}>
        <div className="collection">
          <div className="catalog-title">
            <h1>{companyPractice ? cognizant : 'All problems'}</h1>
            {target && (
              <a className="continue" href={'#/practice/' + target.id}>
                {resume ? 'Resume' : 'Start practice'}
                <span>{target.title}</span>
                <ArrowRight />
              </a>
            )}
          </div>
          {companyPractice && <div className="starters">
            <span>Original practice set · Python + SQL · Start with strings, arrays and SQL joins.</span>
            <progress aria-label="Cognizant progress" value={cognizantPrograms.filter(p => getStatus(p) === 'Completed').length} max={cognizantPrograms.length} />
            <span>{cognizantPrograms.filter(p => getStatus(p) === 'Completed').length}/{cognizantPrograms.length} completed</span>
          </div>}
          <div className="languages">
            {(companyPractice ? ['', 'Python', 'SQL'] : ['', 'Python', basic, blind75, ...languages.slice(1)]).map((l) => (
              <button
                key={l}
                aria-pressed={l === language}
                onClick={() => {
                  setLanguage(l)
                  setDifficulty('')
                  setTop(false)
                  setMethod('')
                  setCategory('')
                }}
              >
                {l && !isCollection(l) && <Logo name={l} />}
                {l || (companyPractice ? 'All Cognizant questions' : 'All languages')}
              </button>
            ))}
          </div>
          {isBasic && (
            <div className="starters">
              <button aria-pressed={top} onClick={() => setTop(!top)}>
                Top 15
              </button>
              <progress
                aria-label="Top 15 progress"
                value={done}
                max={starters.length}
              />
              <span>
                {done}/{starters.length} completed (
                {Math.round((done * 100) / starters.length)}%)
              </span>
              <button onClick={resetStarters}>Reset Top 15 progress</button>
            </div>
          )}
          <div className="filters">
            <div className="find">
              <Search />
              <input
                type="search"
                placeholder="Search problems or approaches..."
                aria-label="Search problems"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              aria-label="Topic"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All topics</option>
              {[...new Set(pool.map(topic))].sort().map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            {showDifficulty ? (
              <select
                aria-label="Difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="">All difficulties</option>
                <option>Easy</option>
                <option>Medium</option>
              </select>
            ) : (
              <select
                aria-label="Approach filter"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option value="">All approaches</option>
                {[
                  'Brute force',
                  'Time optimized',
                  'Space optimized',
                  'Dynamic programming',
                  'Recursion',
                ].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            )}
            <select
              aria-label="Progress"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All progress</option>
              {['Not started', 'In progress', 'Completed'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="matches">
            <span aria-live="polite">
              {results.length} problem{results.length === 1 ? '' : 's'}
            </span>
            {(language || query || category || status || method) && (
              <button onClick={reset}>
                <X />
                Reset filters
              </button>
            )}
          </div>
          <div className="directory">
            <div className="entry labels">
              <span>Problem</span>
              <span>Language</span>
              <span>Topic</span>
              <span>{showDifficulty ? 'Difficulty' : 'Approaches'}</span>
            </div>
            {results.map((p) => {
              const progress = getStatus(p)
              const Icon =
                progress === 'Completed'
                  ? CheckCircle2
                  : progress === 'In progress'
                    ? CircleDashed
                    : Circle
              const methods = approaches(p)
              const selected =
                methods.find((a) => method && a.name.startsWith(method)) ??
                methods.find(
                  (a) =>
                    query.trim() &&
                    a.name.toLowerCase().includes(query.trim().toLowerCase()),
                )
              return (
                <a
                  className="entry"
                  key={p.id}
                  href={
                    '#/practice/' + p.id + (selected ? '/' + selected.id : '')
                  }
                >
                  <strong>
                    <Icon
                      aria-label={progress}
                      className={
                        progress === 'Completed'
                          ? 'done'
                          : progress === 'In progress'
                            ? 'started'
                            : ''
                      }
                    />
                    {companyPractice ? p.priority + '. ' : ''}{p.title}
                  </strong>
                  <span className="lang">
                    <Logo name={p.language} />
                    {p.language}
                  </span>
                  <span className="category">{topic(p)}</span>
                  <span
                    className="count"
                    title={methods.map((a) => a.name).join(', ')}
                  >
                    {showDifficulty ? p.difficulty : methods.length}
                  </span>
                  <ChevronRight />
                </a>
              )
            })}
            {!results.length && (
              <p>
                No matching problems. Try another search or reset the filters.
              </p>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
