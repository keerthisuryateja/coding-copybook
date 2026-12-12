import { useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import type { Copy, Settings } from '../practice'
import './editor.css'

type Props = {
  language: string
  solution: string
  copy: Copy
  change: (copy: Copy) => void
  settings: Settings
}
const token =
  /("[^"\n]*"|'[^'\n]*')|\b(\d+)\b|\b(for|if|else|return|def|class|void|int|while|in|let|const|from|import|public|static|SELECT|FROM|WHERE|JOIN|ORDER|BY|ON)\b|(\w+)(?=\()/g
function colors(code: string) {
  const result: string[] = []
  for (const m of code.matchAll(token)) {
    for (let j = 0; j < m[0].length; j++)
      result[m.index + j] = m[1]
        ? 'string'
        : m[2]
          ? 'number'
          : m[3]
            ? 'keyword'
            : 'call'
  }
  return result
}
export function Editor({
  language,
  solution,
  copy: { text, cursor },
  change,
  settings,
}: Props) {
  const input = useRef<HTMLTextAreaElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const lines = solution.split('\n')
  let offset = 0
  const starts = lines.map((line) => {
    const start = offset
    offset += line.length + 1
    return start
  })
  const row = solution.slice(0, cursor).split('\n').length - 1
  const column = cursor - starts[row]
  const palette = settings.syntax ? colors(solution) : []
  const move = (pos: number) =>
    change({ text, cursor: Math.max(0, Math.min(solution.length, pos)) })
  function replace(value: string, pos = cursor, erase = false) {
    // Follow the guide only at an actual line break, including nested blocks.
    if (language === 'Python' && value === '\n' && solution[pos] === '\n') {
      value += lines[row + 1].match(/^[ \t]*/)![0]
    }
    const chars = text.padEnd(pos, '\0').split('')
    for (const char of value) {
      if (pos >= solution.length) break
      chars[pos++] = char
    }
    change({
      text: chars.join('').replace(/\0+$/, ''),
      cursor: erase ? pos - 1 : pos,
    })
  }
  function keydown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.nativeEvent.isComposing) return
    if (e.key === 'Tab' && e.shiftKey) return
    switch (e.key) {
      case 'ArrowLeft':
        move(cursor - 1)
        break
      case 'ArrowRight':
        move(cursor + 1)
        break
      case 'ArrowUp':
      case 'ArrowDown': {
        const next = row + (e.key === 'ArrowUp' ? -1 : 1)
        if (lines[next] != null)
          move(starts[next] + Math.min(column, lines[next].length))
        break
      }
      case 'Home':
        move(starts[row])
        break
      case 'End':
        move(starts[row] + lines[row].length)
        break
      case 'Backspace':
        if (cursor) replace('\0', cursor - 1, true)
        break
      case 'Delete':
        if (cursor < solution.length) replace('\0', cursor, true)
        break
      case 'Enter':
        replace('\n')
        break
      case 'Tab':
        replace(' '.repeat(settings.tab))
        break
      default:
        if (e.key.length !== 1) return
        replace(e.key)
    }
    e.preventDefault()
  }
  useLayoutEffect(() => {
    const box = area.current!
    const caret = box.querySelector<HTMLElement>('.caret')!
    const r = caret.getBoundingClientRect(),
      b = box.getBoundingClientRect()
    if (r.bottom > b.bottom - 15) box.scrollTop += r.bottom - b.bottom + 22
    if (r.top < b.top + 5) box.scrollTop -= b.top - r.top + 14
    const left = box.querySelector('b')!.getBoundingClientRect().right
    if (r.left < left + 3) box.scrollLeft -= left - r.left + 18
    if (r.right > b.right - 15) box.scrollLeft += r.right - b.right + 24
  }, [cursor, settings.font, solution])
  return (
    <div
      className="trace"
      ref={area}
      style={{ fontSize: settings.font }}
      onClick={() => input.current?.focus({ preventScroll: true })}
      onDrop={(e) => e.preventDefault()}
    >
      <textarea
        ref={input}
        autoFocus={!window.matchMedia('(pointer: coarse)').matches}
        aria-label="Practice editor"
        value=" "
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        autoComplete="off"
        onPaste={(e) => e.preventDefault()}
        onKeyDown={keydown}
        onFocus={(e) => e.target.setSelectionRange(1, 1)}
        onChange={(e) => {
          const value = e.target.value
          if (value.length === 2) replace(value[1])
          if (!value.length && cursor) replace('\0', cursor - 1, true)
        }}
      />
      <div className="sheet" aria-hidden>
        {lines.map((line, r) => (
          <div className="line" key={r}>
            <b>{r + 1}</b>
            <div
              className="source"
              onClick={(e) => {
                const start = e.currentTarget.getBoundingClientRect().left
                const width = area
                  .current!.querySelector('.cell')!
                  .getBoundingClientRect().width
                move(
                  starts[r] +
                    Math.max(
                      0,
                      Math.min(
                        line.length,
                        Math.floor((e.clientX - start) / width),
                      ),
                    ),
                )
              }}
            >
              {[...(line + '\n')].map((expected, c) => {
                const i = starts[r] + c
                const actual = text[i]
                const typed = !!actual && actual !== '\0'
                const wrong = typed && actual !== expected
                const char = typed ? actual : expected
                const style = !typed
                  ? 'ghost'
                  : wrong && settings.highlight
                    ? 'wrong'
                    : palette[i] || 'correct'
                return (
                  <span
                    key={c}
                    className={'cell ' + style + (cursor === i ? ' caret' : '')}
                  >
                    {wrong && char === ' '
                      ? '·'
                      : char === '\n'
                        ? wrong
                          ? '↵'
                          : ' '
                        : char}
                  </span>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
