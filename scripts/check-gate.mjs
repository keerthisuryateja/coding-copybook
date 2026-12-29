import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
const history = JSON.parse(
  readFileSync(new URL('../src/history.json', import.meta.url), 'utf8'),
)
const links = new Set()
const images = new Set()
for (let year = 1987; year < 2022; year++) {
  const sets = [2014, 2015].includes(year)
    ? 3
    : [2016, 2017, 2021].includes(year)
      ? 2
      : 1
  for (let set = 1; set <= sets; set++) {
    const paper = year + '-' + set
    const list = history[paper]
    assert(list?.length, paper)
    if (year >= 2003)
      assert.equal(
        list.length,
        year >= 2010 ? 65 : year === 2009 ? 60 : year >= 2006 ? 85 : 90,
        paper,
      )
    for (const q of list) {
      const id = paper + '/' + q.label
      assert(!links.has(id) && encodeURI(id) === id, id)
      links.add(id)
      assert.equal(q.path.length, 3, id)
      assert(
        q.path.every((title) => title && title !== '?'),
        id,
      )
      assert(['Written', 'NAT', 'MCQ', 'MSQ'].includes(q.type), id)
      assert(
        ['Written', 'NAT'].includes(q.type)
          ? q.parts.length === 1
          : q.parts.length >= 3 && q.parts.length <= 9,
        id,
      )
      assert(/^(?:\d+|CS-\d{4}-Q\d+)$/.test(q.ref), id)
      assert(q.parts[0][0].replace(/⟦.*?⟧/g, '').trim(), id)
      for (const [text] of q.parts) {
        assert(text.trim() && !text.includes('�'), id)
        for (const [, file] of text.matchAll(/⟦([^⟧]+)⟧/g)) {
          assert(
            /^[\da-f.-]+\.webp$/.test(file) &&
              existsSync(
                new URL('../public/diagrams/' + file, import.meta.url),
              ),
            id,
          )
          images.add(file)
        }
      }
    }
  }
}
console.log(links.size, 'question links and', images.size, 'diagrams verified')
