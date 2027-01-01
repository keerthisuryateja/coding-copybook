import {
  ArrowRight,
  CheckCircle2,
  Circle,
  CircleDashed,
  CodeXml,
  Settings,
} from 'lucide-react'
import { approaches, library, progressKey, cognizant } from '../library'
import type { State } from '../practice'
import { roadmap, type RoadmapTopic } from '../roadmap'
import './roadmap.css'

const searchable = library.filter((p) => p.category !== cognizant).map((problem) => ({
  problem,
  text: [
    problem.title,
    problem.category,
    problem.subcategory,
    problem.language,
    ...approaches(problem).map((method) => method.name),
  ]
    .join(' ')
    .toLowerCase(),
}))

function findMatches(topic: RoadmapTopic) {
  const sections = topic.title.split(':')
  const candidates = [
    topic.search,
    topic.title,
    ...(sections.length > 1 ? [sections.slice(1).join(':')] : []),
    ...topic.title.split(/[,:;]/),
  ].filter((value): value is string => !!value?.trim())
  const search = candidates.find((candidate) =>
    searchable.some(({ text }) =>
      text.includes(candidate.toLowerCase().trim()),
    ),
  )
  return {
    search,
    problems: search
      ? searchable
          .filter(({ text }) => text.includes(search.toLowerCase().trim()))
          .map(({ problem }) => problem)
      : [],
  }
}

export function Roadmap({
  state,
  settings,
}: {
  state: State
  settings: () => void
}) {
  return (
    <>
      <header className="catalog-head">
        <a className="brand" href="#/roadmap">
          <CodeXml />
          CodeCopy
        </a>
        <span className="caption">Roadmap</span>
        <a className="gate-link" href="./gate-pyqs/">GATE CSE</a>
        <a className="gate-link" href="./tg-eapcet/">TG EAPCET</a>
        <a className="gate-link" href="./sql/">SQL Quiz</a>
        <a className="gate-link" href="./interview-questions/">Interviews</a>
        <a className="gate-link" href="./confidence/">Confidence</a>
        <a className="roadmap-problems-link" href="#/problems">
          All problems
          <ArrowRight />
        </a>
        <button className="settings" aria-label="Settings" onClick={settings}>
          <Settings />
        </button>
      </header>
      <main className="roadmap-page">
        <div className="roadmap-content">
          <div className="roadmap-title">
            <h1>Roadmap</h1>
          </div>
          <div className="roadmap-sections">
            {roadmap.map((section) => (
              <section className="roadmap-section" key={section.number}>
                <h2>
                  <span>{section.number}.</span> {section.title}
                </h2>
                <div className="roadmap-groups">
                  {section.groups.map((group) => (
                    <div className="roadmap-group" key={group.title}>
                      <h3>{group.title}</h3>
                      <ul>
                        {group.topics
                          .flatMap((item) => {
                            const titles = item.title
                              .split(',')
                              .map((title) => title.trim())
                              .filter(Boolean)
                            return titles.map((title) =>
                              titles.length === 1
                                ? item
                                : { title },
                            )
                          })
                          .map((item) => {
                          const { search, problems } = findMatches(item)
                          const complete =
                            problems.length > 0 &&
                            problems.every((problem) =>
                              approaches(problem).some((method) =>
                                state.completed.includes(
                                  progressKey(problem, method.id),
                                ),
                              ),
                            )
                          const started = problems.some((problem) =>
                            approaches(problem).some((method) => {
                              const key = progressKey(problem, method.id)
                              return (
                                state.completed.includes(key) ||
                                !!state.progress[key]?.copies.some(
                                  (copy) => copy?.text,
                                )
                              )
                            }),
                          )
                          const Icon = complete
                            ? CheckCircle2
                            : started
                              ? CircleDashed
                              : Circle
                          const content = (
                            <>
                              <Icon
                                aria-label={
                                  complete
                                    ? 'Completed'
                                    : started
                                      ? 'In progress'
                                      : 'Not started'
                                }
                                className={
                                  complete
                                    ? 'completed'
                                    : started
                                      ? 'started'
                                      : ''
                                }
                              />
                              <span>{item.title}</span>
                            </>
                          )
                          return (
                            <li key={item.title}>
                              {search ? (
                                <a
                                  className="roadmap-topic"
                                  href={
                                    '#/problems/' + encodeURIComponent(search)
                                  }
                                >
                                  {content}
                                </a>
                              ) : (
                                <span className="roadmap-topic unavailable">
                                  <Circle aria-hidden="true" />
                                  <span>{item.title}</span>
                                </span>
                              )}
                            </li>
                          )
                          })}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}
