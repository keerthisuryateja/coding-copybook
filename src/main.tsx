import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  House,
  Pencil,
  Play,
  RotateCcw,
  X,
} from 'lucide-react'
import '@fontsource-variable/geist'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import {
  initial,
  basicPrograms,
  cognizant,
  cognizantPrograms,
  starters,
  library,
  programs,
  approaches,
  progressKey,
  type Problem,
} from './library'
import { Catalog, type Filters } from './components/Catalog'
import { Roadmap } from './components/Roadmap'
import { usePractice, blank, fresh, errors, type Copy } from './practice'
import { Editor } from './components/Editor'
import { Header, Sidebar } from './components/Navigation'
import { Preferences } from './components/Preferences'
import { Question } from './components/Question'

function App() {
  const practice = usePractice()
  const { state, update } = practice
  const [hash, navigate] = useState(location.hash)
  const filters = useRef<Filters>({
    language: '',
    query: '',
    category: '',
    status: '',
    method: '',
    difficulty: '',
    top: false,
    scroll: 0,
  })
  const [prefs, configure] = useState(false)
  useEffect(() => {
    const onChange = () => navigate(location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const [, route, slug, variant] = hash.split('/')
  const current =
    route === 'practice' ? library.find((p) => p.id === slug) : undefined
  const last = library.find((p) => p.id === state.id && p.category !== cognizant) ?? initial
  return (
    <div className={'app' + (state.settings.light ? ' light' : '')}>
      {current ? (
        <Practice
          {...practice}
          current={current}
          variant={variant}
          top={filters.current.top}
          prefs={prefs}
          configure={configure}
        />
      ) : route === 'problems' || route === 'cognizant' ? (
        <Catalog
          key={route + (slug || 'all')}
          companyPractice={route === 'cognizant'}
          filters={filters}
          update={practice.update}
          state={state}
          current={last}
          settings={() => configure(true)}
          initialQuery={slug ? decodeURIComponent(slug) : undefined}
        />
      ) : (
        <Roadmap state={state} settings={() => configure(true)} />
      )}
      {prefs && (
        <Preferences
          value={state.settings}
          change={(settings) => update({ settings })}
          close={() => {
            configure(false)
            requestAnimationFrame(() =>
              document
                .querySelector('textarea')
                ?.focus({ preventScroll: true }),
            )
          }}
        />
      )}
    </div>
  )
}
function Practice({
  state,
  update,
  failed,
  current,
  variant,
  top,
  prefs,
  configure,
}: ReturnType<typeof usePractice> & {
  current: Problem
  top: boolean
  variant?: string
  prefs: boolean
  configure: (open: boolean) => void
}) {
  const { settings, history, completed, progress, ratio } = state
  const { language, category, title } = current
  const choices = approaches(current)
  const selection =
    choices.find((a) => a.id === (variant || state.methods?.[current.id])) ??
    choices[0]
  const solution = selection.solution
  const id = progressKey(current, selection.id)
  useEffect(() => {
    if (!variant || variant !== selection.id) {
      window.history.replaceState(
        null,
        '',
        '#/practice/' + current.id + '/' + selection.id,
      )
    }
    update({
      id: current.id,
      history: { ...history, [language]: current.id },
      methods: { ...state.methods, [current.id]: selection.id },
    })
    auto.current = false
  }, [id, variant])
  const list = category === cognizant ? cognizantPrograms : programs(language)
  const { index: stored, copies } = progress[id] ?? fresh
  const index = Math.min(stored, settings.repetitions - 1)
  const copy = copies[index] ?? blank
  const mistakes = errors(copy.text, solution)
  const complete = copy.text === solution
  const final = index === settings.repetitions - 1
  const finished = Array.from(
    { length: settings.repetitions },
    (_, i) => copies[i]?.text === solution,
  ).every(Boolean)
  useEffect(() => {
    if (finished && !completed.includes(id))
      update({ completed: [...completed, id] })
  }, [finished, id])
  const [drawer, display] = useState(false)
  const [showResult, setShowResult] = useState(false)
  function run() {
    setShowResult(true)
    focus()
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        prefs ||
        drawer ||
        e.isComposing ||
        e.key !== 'Enter' ||
        !(e.ctrlKey || e.metaKey)
      )
        return
      e.preventDefault()
      run()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [prefs, drawer])
  useEffect(() => setShowResult(false), [id, index, copy.text])
  const workspace = useRef<HTMLDivElement>(null)
  const focus = () =>
    requestAnimationFrame(() =>
      document.querySelector('textarea')?.focus({ preventScroll: true }),
    )
  function select(p: Problem) {
    location.hash = '/practice/' + p.id
    display(false)
    focus()
  }
  function switchTo(l: string) {
    const available = category === cognizant
      ? cognizantPrograms.filter((p) => p.language === l)
      : programs(l)
    const target = available.find((p) => p.id === history[l]) ??
      (category !== cognizant && l === 'Python' ? initial : available[0])
    if (target) select(target)
  }
  function edit(next: Copy) {
    const saved = [...copies]
    saved[index] = next
    update({ progress: { ...progress, [id]: { index, copies: saved } } })
  }
  function go(step: number) {
    if (step === 1 && final) {
      const sequence = category === cognizant ? cognizantPrograms : top && starters.includes(current)
        ? starters
        : basicPrograms.includes(current) ? basicPrograms : list
      select(sequence[(sequence.indexOf(current) + 1) % sequence.length])
      return
    }
    update({ progress: { ...progress, [id]: { index: index + step, copies } } })
    focus()
  }
  const auto = useRef(false)
  function type(next: Copy) {
    auto.current = !complete && next.text === solution
    edit(next)
  }
  useEffect(() => {
    if (
      !complete ||
      !auto.current ||
      !settings.auto ||
      showResult ||
      prefs ||
      drawer ||
      final
    )
      return
    const timer = setTimeout(() => {
      auto.current = false
      go(1)
    }, 650)
    return () => clearTimeout(timer)
  }, [id, index, complete, settings.auto, prefs, drawer, final, showResult])
  function resize(n: number) {
    update({ ratio: Math.min(58, Math.max(26, n)) })
  }
  return (
    <div
      className={'practice-shell' + (drawer ? ' drawer' : '')}
      style={
        {
          '--ghost': settings.opacity / 100,
          '--split': ratio + '%',
        } as CSSProperties
      }
    >
      <Header
        {...{ current, select, switchTo }}
        settings={() => configure(true)}
        menu={() => display(!drawer)}
      />
      {drawer && (
        <button
          aria-label="Dismiss navigation"
          className="shade"
          onClick={() => display(false)}
        />
      )}
      <Sidebar
        {...{ current, select, list }}
        completed={completed.map((key) => key.split(':')[0])}
        close={() => display(false)}
      />
      <main>
        <nav>
          <a href={category === cognizant ? "#/cognizant" : "#/problems"} aria-label={category === cognizant ? "Cognizant Practice" : "All problems"} title="Back to problems">
            <House />
          </a>
          <ChevronRight />
          {language}
          <ChevronRight />
          <span>{category}</span>
          <ChevronRight />
          <strong>{title}</strong>
          {choices.length > 1 && (
            <label className="method">
              Approach
              <select
                aria-label="Approach"
                value={selection.id}
                onChange={(e) => {
                  location.hash =
                    '/practice/' + current.id + '/' + e.target.value
                }}
              >
                {choices.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                    {completed.includes(progressKey(current, a.id)) ? ' ✓' : ''}
                  </option>
                ))}
              </select>
            </label>
          )}
        </nav>
        {failed && (
          <p>
            Local storage unavailable. Progress is saved for this session only.
          </p>
        )}
        <div className="workspace" ref={workspace}>
          <Question key={id} p={current} method={selection} />
          <div
            role="separator"
            aria-label="Resize panels"
            aria-orientation="vertical"
            aria-valuemin={26}
            aria-valuemax={58}
            aria-valuenow={Math.round(ratio)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') resize(ratio - 2)
              if (e.key === 'ArrowRight') resize(ratio + 2)
            }}
            onPointerDown={(e) =>
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
              const box = workspace.current!.getBoundingClientRect()
              resize(((e.clientX - box.left) / box.width) * 100)
            }}
          />
          <section className="panel practice">
            <div className="bar">
              <h2>
                <Pencil />
                Your Copy
              </h2>
              <button
                aria-label="Previous repetition"
                disabled={!index}
                onClick={() => go(-1)}
              >
                <ChevronLeft />
              </button>
              <span>
                Repetition{' '}
                <strong>
                  {index + 1} / {settings.repetitions}
                </strong>
              </span>
              <button
                aria-label="Next repetition"
                disabled={!complete || final}
                onClick={() => go(1)}
              >
                <ChevronRight />
              </button>
            </div>
            <Editor
              key={id + index}
              {...{ language, solution, copy, settings }}
              change={type}
            />
            {showResult && (
              <section className="run-result" aria-label="Run result">
                <button
                  aria-label="Close result"
                  onClick={() => {
                    setShowResult(false)
                    focus()
                  }}
                >
                  <X />
                </button>
                <div aria-live="polite">
                  {complete ? (
                    <>
                      <strong>Output</strong>
                      <pre>{current.output}</pre>
                    </>
                  ) : mistakes ? (
                    'Correct the mistakes and run again.'
                  ) : (
                    'Finish typing the copy to see the output.'
                  )}
                </div>
              </section>
            )}
            <footer>
              <div role="status" className={mistakes ? 'bad' : ''}>
                {mistakes ? <CircleX /> : <CircleCheck />}
                {complete
                  ? 'Complete'
                  : mistakes + ' mistake' + (mistakes === 1 ? '' : 's')}
              </div>
              <button
                onClick={() => {
                  edit(blank)
                  focus()
                }}
              >
                <RotateCcw />
                Clear
              </button>
              <button
                className="run"
                title="Run (Ctrl+Enter)"
                aria-keyshortcuts="Control+Enter Meta+Enter"
                onClick={run}
              >
                <Play /> Run
              </button>
              <button
                className="primary"
                disabled={!complete}
                onClick={() => go(1)}
              >
                {final ? 'Next Program' : 'Next Copy'}
                <ArrowRight />
              </button>
            </footer>
          </section>
        </div>
      </main>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
