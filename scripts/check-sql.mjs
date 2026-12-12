import { PGlite } from '@electric-sql/pglite'
import { readdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const db = new PGlite()
const setup = {
  'sql-list-tables': 'CREATE TABLE books(id int); CREATE TABLE loans(id int);',
  'sql-available-books': 'CREATE TABLE books(title text, available boolean);',
  'sql-email-index': 'CREATE TABLE contacts(email text);',
  'sql-insert-author': 'CREATE TABLE authors(id int, name text);',
}
let count = 0
for (const file of readdirSync('src/problems/sql')) {
  const exercises = JSON.parse(readFileSync('src/problems/sql/' + file, 'utf8'))
  for (const p of exercises.flatMap((problem) => [
    problem,
    ...(problem.alternatives ?? []).map((a) => ({
      ...problem,
      solution: a.solution,
    })),
  ])) {
    await db.exec('DROP SCHEMA public CASCADE; CREATE SCHEMA public;')
    if (setup[p.id]) await db.exec(setup[p.id])
    for (const table of p.tables ?? []) {
      const columns = table.columns.map((name, i) => {
        const value = table.rows.find((row) => row[i] != null)[i]
        const type =
          name === 'booked_at'
            ? 'date'
            : typeof value === 'number'
              ? 'integer'
              : 'text'
        return name + ' ' + type
      })
      await db.exec(
        'CREATE TABLE ' + table.name + ' (' + columns.join(',') + ')',
      )
      for (const row of table.rows) {
        await db.query(
          'INSERT INTO ' +
            table.name +
            ' VALUES (' +
            row.map((_, i) => '$' + (i + 1)).join(',') +
            ')',
          row,
        )
      }
    }
    const results = await db.exec(p.solution, { rowMode: 'array' })
    const { rows } =
      p.category === 'Transactions'
        ? await db.query('SELECT * FROM accounts ORDER BY id', [], {
            rowMode: 'array',
          })
        : results.at(-1)
    if (!['Views', 'Indexes', 'Constraints', 'DDL'].includes(p.category)) {
      const output = rows
        .map((row) => row.map((v) => v ?? 'NULL').join('  '))
        .join('\n')
      assert.equal(output, p.output, p.id)
    }
    count++
  }
}
await db.close()
console.log(count + ' SQL exercises passed')
