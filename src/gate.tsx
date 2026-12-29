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

type Question = { type: string; page: number; parts: [string, number][] }
const bank = data as unknown as Record<string, Question[]>
const papers = Object.keys(bank)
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
    id.slice(0, 4) + (Number(id.slice(0, 4)) >= 2024 ? ' · Set ' + id[5] : '')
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
  const [, slug, num] = hash.split('/')
  const paper = papers.includes(slug) ? slug : '2026-1'
  const list = bank[paper]
  const no = Number.isInteger(+num) && list[+num - 1] ? +num : 1
  const q = list[no - 1],
    id = paper + '/' + no,
    value = answers[id] || ''
  const count = list.filter((_, i) => answers[paper + '/' + (i + 1)]).length
  const term = query.toLowerCase().trim()
  const matches = list
    .map((p, i) => ({ p, n: i + 1 }))
    .filter(
      ({ p, n }) =>
        !term ||
        ('q' + n + ' ' + p.type + ' ' + p.parts[0][0])
          .toLowerCase()
          .includes(term),
    )
  useEffect(() => {
    const change = () => {
      setHash(location.hash)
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
      'GATE CSE ' + paperTitle(paper) + ' · Q' + no + ' | CodeCopy'
  }, [id])
  function answer(v: string) {
    const next = { ...answers, [id]: v }
    save(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {}
  }
  function part(i: number) {
    const [text, width] = q.parts[i]
    return (
      <img
        style={{ width: width / 24 + 'em' }}
        src={base + 'gate/' + paper + '/' + no + '-' + i + '.webp'}
        alt={text || 'Figure ' + i}
      />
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
        <label htmlFor="paper">Question paper</label>
        <select
          id="paper"
          value={paper}
          onChange={(e) => {
            search('')
            location.hash = '/' + e.target.value + '/1'
          }}
        >
          {papers.map((k) => (
            <option key={k} value={k}>
              {paperTitle(k)}
            </option>
          ))}
        </select>
        <div className="g-search">
          <Search />
          <input
            type="search"
            placeholder="Search this paper"
            aria-label="Search this paper"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <div className="g-progress">
          {count} of {list.length} attempted
        </div>
        <progress max={list.length} value={count} />
        {['General Aptitude', 'Computer Science'].map((section, index) => {
          const items = matches.filter(({ n }) => (index ? n > 10 : n <= 10))
          return items.length ? (
            <section key={section}>
              <h3>{section}</h3>
              <div className="g-grid">
                {items.map(({ n, p }) => (
                  <a
                    key={n}
                    onClick={() => toggle(false)}
                    title={p.type + ' · ' + p.parts[0][0].slice(0, 110)}
                    href={'#/' + paper + '/' + n}
                    aria-label={'Question ' + n}
                    aria-current={n === no ? 'page' : undefined}
                    className={answers[paper + '/' + n] ? 'done' : ''}
                  >
                    {n}
                  </a>
                ))}
              </div>
            </section>
          ) : null
        })}
        {!matches.length && <p>No matching questions</p>}
        <a className="g-archive" href="https://gate2026.iitg.ac.in/download.html" target="_blank" rel="noreferrer">
          Older papers <ExternalLink/>
        </a>
      </div>
      <div className="g-main" key={id}>
        <div className="g-crumb">
          {paperTitle(paper)} <span>/</span>{' '}
          {no <= 10 ? 'General Aptitude' : 'Computer Science'}{' '}
          <a
            href={source(paper) + '#page=' + q.page}
            target="_blank"
            rel="noreferrer"
          >
            Paper <ExternalLink />
          </a>
        </div>
        <div className="g-panels">
          <section className="g-card">
            <div className="g-title">
              <BookOpen />
              <h1>Question {no}</h1>
            </div>
            <div className="g-meta">
              {q.type} ·{' '}
              {no <= 5 || (no >= 11 && no <= 35) ? '1 mark' : '2 marks'}
            </div>
            <div className="g-body">
              <a
                href={base + 'gate/' + paper + '/' + no + '-0.webp'}
                target="_blank"
                rel="noreferrer"
              >
                {part(0)}
              </a>
            </div>
          </section>
          <section className="g-card">
            <div className="g-title">
              <ListChecks />
              <h1>{q.type === 'NAT' ? 'Your answer' : 'Options'}</h1>
            </div>
            <div className="g-meta">
              {q.type === 'NAT'
                ? 'Enter a numerical answer'
                : q.type === 'MSQ'
                  ? 'Select one or more options'
                  : 'Select one option'}
            </div>
            <div className="g-body">
              {q.type === 'NAT' ? (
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
                ['A', 'B', 'C', 'D'].map((letter, i) => {
                  const on = value.includes(letter)
                  return (
                    <button
                      key={letter}
                      className="g-option"
                      aria-pressed={on}
                      onClick={() =>
                        answer(
                          q.type === 'MCQ'
                            ? letter
                            : on
                              ? value.replace(letter, '')
                              : value + letter,
                        )
                      }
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
                disabled={no === 1}
                onClick={() => (location.hash = '/' + paper + '/' + (no - 1))}
              >
                <ChevronLeft />
              </button>
              <button
                disabled={no === list.length}
                onClick={() => (location.hash = '/' + paper + '/' + (no + 1))}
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
