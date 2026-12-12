import { CodeXml, Database } from 'lucide-react'
import type { Problem, Method } from '../library'
export function Question({ p, method }: { p: Problem; method: Method }) {
  return (
    <article className="panel">
      <div className="heading">
        <div className="symbol">
          {p.title.startsWith('Fibonacci') ? (
            <span>
              ƒ<sub>n</sub>
            </span>
          ) : p.language === 'SQL' ? (
            <Database />
          ) : (
            <CodeXml />
          )}
        </div>
        <div>
          <h1>{p.title}</h1>
          <div className="subtitle">
            {p.category}
            {p.difficulty && ' · ' + p.difficulty}
            {p.category !== p.subcategory && ' · ' + p.subcategory}
          </div>
        </div>
      </div>
      <div className="prompt">
        <h3>Question</h3>
        <p>{p.question}</p>
        {method.time && (
          <div className="complexity">
            <span>Time O({method.time})</span>
            <span>Space O({method.space})</span>
          </div>
        )}
      </div>
      {p.tables?.map((t) => (
        <div className="table" key={t.name}>
          <table>
            <caption>{t.name}</caption>
            <thead>
              <tr>
                {t.columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((v, j) => (
                    <td key={j}>{v ?? 'NULL'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <div className="example">
        <strong>Example</strong>
        {p.input && (
          <div>
            <span>Input:</span>
            <code>{p.input}</code>
          </div>
        )}
        <div>
          <span>Output:</span>
          <code>{p.output}</code>
        </div>
      </div>
    </article>
  )
}
