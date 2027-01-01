import { useEffect, useRef, useState, useId } from 'react'
import {
  Braces,
  Brackets,
  Check,
  ChevronDown,
  ChevronRight,
  CircleSlash,
  CodeXml,
  Database,
  FileText,
  FunctionSquare,
  Hash,
  Layers,
  ListTree,
  Menu,
  Network,
  PencilLine,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  Sigma,
  SquareTerminal,
  Table2,
  Type,
  Variable,
  X,
  type LucideIcon,
} from 'lucide-react'
import { FaJava, FaPython } from 'react-icons/fa'
import { SiC, SiCplusplus, SiJavascript } from 'react-icons/si'
import { languages, library, isCollection, blind75, cognizant, type Problem } from '../library'
type NavProps = { current: Problem; select: (p: Problem) => void }
export function Logo({ name }: { name: string }) {
  const clip = useId()
  if (name === 'Python')
    return (
      <svg viewBox="0 32 448 448" aria-hidden>
        <defs>
          <clipPath id={clip}>
            <path d="M0 0H340V206L308 256H155L110 294V375H0Z" />
          </clipPath>
        </defs>
        <FaPython
          color="#ffda51"
          size={512}
          x={-32}
          style={{ width: 512, height: 512 }}
        />
        <g clipPath={'url(#' + clip + ')'}>
          <FaPython
            color="#4187be"
            size={512}
            x={-32}
            style={{ width: 512, height: 512 }}
          />
        </g>
      </svg>
    )
  const Icon =
    {
      Java: FaJava,
      C: SiC,
      'C++': SiCplusplus,
      JavaScript: SiJavascript,
      SQL: Database,
    }[name] || Database
  return <Icon color={name === 'JavaScript' ? '#edcf36' : '#539bea'} />
}
export function Header({
  current,
  select,
  switchTo,
  settings,
  menu,
}: NavProps & {
  switchTo: (l: string) => void
  settings: () => void
  menu: () => void
}) {
  const [popup, show] = useState('')
  const [query, search] = useState('')
  const [index, highlight] = useState(0)
  const box = useRef<HTMLInputElement>(null)
  const matches = library
    .filter((p) => (p.category === cognizant) === (current.category === cognizant))
    .filter((p) =>
      [p.title, p.language, p.category, p.subcategory]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(b.language === current.language) -
        Number(a.language === current.language),
    )
  function choose(p: Problem) {
    select(p)
    show('')
    search('')
  }
  useEffect(() => {
    function close(e: PointerEvent) {
      if (!(e.target as Element).closest('.popup')) show('')
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        show('')
        search('')
        box.current?.blur()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        box.current?.focus()
      }
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', key)
    }
  }, [])
  return (
    <header>
      <button className="mobile" aria-label="Toggle topics" onClick={menu}>
        <Menu />
      </button>
      <a href="#/problems" className="brand" aria-label="All problems">
        <CodeXml />
        CodeCopy
      </a>
      <a className="caption gate-link" href="./gate-pyqs/">GATE CSE</a>
        <a className="gate-link" href="./tg-eapcet/">TG EAPCET</a>
      <a className="caption gate-link" href="./sql/">SQL Quiz</a>
      <a className="caption gate-link" href="./interview-questions/">Interviews</a>
      <a className="caption gate-link" href="./confidence/">Confidence</a>
      <div className="popup language">
        <button
          aria-expanded={popup === 'language'}
          onClick={() => show(popup === 'language' ? '' : 'language')}
        >
          <Logo name={current.language} />
          {current.language}
          <ChevronDown />
        </button>
        {popup === 'language' && (
          <div className="dropdown">
            {(current.category === cognizant ? ['Python', 'SQL'] : languages).map((l) => (
              <button
                key={l}
                onClick={() => {
                  switchTo(l)
                  show('')
                }}
              >
                <Logo name={l} />
                {l}
                {l === current.language && <Check />}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={'popup search ' + (popup === 'search' ? 'opened' : '')}>
        <button
          aria-label="Search programs"
          onClick={() => {
            show('search')
            box.current?.focus()
          }}
        >
          <Search />
        </button>
        <input
          ref={box}
          placeholder="Search programs..."
          aria-label="Search programs"
          value={query}
          onFocus={() => show('search')}
          onClick={() => show('search')}
          onChange={(e) => {
            search(e.target.value)
            highlight(0)
            show('search')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches[index]) {
              e.preventDefault()
              choose(matches[index])
            }
            if (['ArrowUp', 'ArrowDown'].includes(e.key) && matches.length) {
              e.preventDefault()
              const next =
                (index + (e.key === 'ArrowUp' ? -1 : 1) + matches.length) %
                matches.length
              highlight(next)
              document
                .querySelectorAll('.results button')
                [next]?.scrollIntoView({ block: 'nearest' })
            }
          }}
        />
        {popup === 'search' && (
          <div className="dropdown results">
            {matches.length ? (
              matches.map((p, i) => (
                <button
                  className={i === index ? 'selected' : ''}
                  key={p.id}
                  onClick={() => choose(p)}
                >
                  {p.title}
                  <small>
                    {p.language} · {p.category}
                  </small>
                </button>
              ))
            ) : (
              <p>No matching programs</p>
            )}
          </div>
        )}
      </div>
      <button className="settings" aria-label="Settings" onClick={settings}>
        <Settings />
      </button>
    </header>
  )
}
const icons: Record<string, LucideIcon> = {
  [blind75]: ListTree,
  'Basics & Syntax': SquareTerminal,
  'Variables & Data Types': Layers,
  Operators: Sigma,
  'Conditional Statements': Network,
  Loops: RefreshCw,
  'Number Programs': Hash,
  'Arrays / Lists': Brackets,
  Strings: Type,
  Dictionaries: Braces,
  Tuples: Variable,
  Sets: CircleSlash,
  Functions: FunctionSquare,
  Recursion: RefreshCw,
  'Pattern Printing': PencilLine,
  'File Handling': FileText,
  'Exception Handling': ShieldAlert,
  'Object-Oriented Programming': Layers,
  'Data Structures & Algorithms': ListTree,
  'Database Fundamentals': Database,
  Joins: Network,
}
export function Sidebar({
  current,
  select,
  list,
  completed,
  close,
}: NavProps & { list: Problem[]; completed: string[]; close: () => void }) {
  const [open, toggle] = useState(current.category)
  const [expanded, expand] = useState(true)
  useEffect(() => {
    toggle(current.category)
    expand(true)
  }, [current])
  useEffect(() => {
    document
      .querySelector('aside .active')
      ?.scrollIntoView({ block: isCollection(current.category)?'center':'nearest' })
  }, [open, current, expanded])
  return (
    <aside>
      <div className="topic-head">
        <button onClick={() => expand(!expanded)}>
          Topics
          <ChevronDown className={expanded ? 'up' : ''} />
        </button>
        <button aria-label="Close topics" className="mobile" onClick={close}>
          <X />
        </button>
      </div>
      {expanded &&
        [...new Set(list.map((p) => p.category))].map((category) => {
          const Icon =
            icons[category] || (current.language === 'SQL' ? Table2 : CodeXml)
          const items = list.filter((p) => p.category === category)
          return (
            <section key={category}>
              <button
                className={
                  'topic ' + (current.category === category ? 'selected' : '')
                }
                aria-expanded={category === open}
                onClick={() => toggle(category === open ? '' : category)}
              >
                <Icon />
                <span>{category}</span>
                {open === category ? <ChevronDown /> : <ChevronRight />}
              </button>
              {open === category && (
                <div className="items">
                  {items.map((p, i) => (
                    <div key={p.id}>
                      {isCollection(category) &&
                        items[i - 1]?.subcategory !== p.subcategory && (
                          <h4>{p.subcategory}</h4>
                        )}
                      <button
                        key={p.id}
                        className={current === p ? 'active' : ''}
                        onClick={() => select(p)}
                      >
                        {completed.includes(p.id) ? (
                          <Check className="done" />
                        ) : (
                          <i />
                        )}
                        {p.title}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )
        })}
    </aside>
  )
}
