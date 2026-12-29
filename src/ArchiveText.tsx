import katex from 'katex'
import 'katex/dist/katex.min.css'

const tokens =
  /(\x60{3}[\s\S]*?\x60{3}|⟦[\da-f.-]+\.webp⟧|\$\$[\s\S]+?(?<!\\)\$\$|(?<!\\)\$(?!\s+has higher)(?:\\\$|\\text(?:bf|sf)?\s*\{(?:[^{}]|\{[^{}]*\})*\}|[^$])+\$)/g

export function ArchiveText({ text }: { text: string }) {
  return (
    <>
      {text.split(tokens).map((token, i) => {
        if (i % 2 === 0) return token.replaceAll('＄', '$')
        if (token.startsWith('\x60'))
          return (
            <code key={i} className="archive-code">
              {token.slice(3, -3).trim()}
            </code>
          )
        if (token.startsWith('⟦'))
          return (
            <img
              key={i}
              className="archive-diagram"
              alt="Exam diagram"
              src={import.meta.env.BASE_URL + 'diagrams/' + token.slice(1, -1)}
            />
          )
        const display = token.startsWith('$$')
        const n = display ? 2 : 1
        const formula = token
          .slice(n, -n)
          .replace(/(?<!\\)\$/g, '')
          .trim()
          .replace(/(?<!\\)([%#])/g, '\\$1')
          .replace(
            /\\text(?:bf|sf)?\s*\{([^{}]*[_^\\][^{}]*)\}/g,
            (_, content: string) => '{' + content + '}',
          )
          .replace(
            /\\(leftarrow|rightarrow|infty|Theta|epsilon)(?=[a-zA-Z])/g,
            '\\$1 ',
          )
          .replace(/\\begin\{align\*?\}/g, '\\begin{aligned}')
          .replace(/\\end\{align\*?\}/g, '\\end{aligned}')
          .replace(/(?<!\\)\\$/, '')
          .replace(/\^\\hat\{\}/g, '\\wedge')
          .replace(
            /\\matrix\{([\s\S]*?)\}\\right \)/g,
            '\\begin{matrix}$1\\end{matrix}\\right )',
          )
          .replace(
            /\\text(?:bf|sf|it)?\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g,
            (original: string, body: string) =>
              /[_^\\]/.test(body) ? '{' + body + '}' : original,
          )
          .replaceAll('\\llap', '\\mathllap')
        // Only KaTeX emits markup. Archived prose and code are React text nodes.
        try {
          const html = katex.renderToString(formula, {
            displayMode: display,
            trust: false,
            strict: 'ignore',
            maxExpand: 500,
            maxSize: 20,
          })
          return (
            <span
              className="archive-formula"
              key={i}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          )
        } catch {
          return <span key={i}>{formula}</span>
        }
      })}
    </>
  )
}
