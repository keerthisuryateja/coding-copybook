import { PGlite } from '@electric-sql/pglite'
import { readdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const db = new PGlite()
const setup = {
  'sql-list-tables': 'CREATE TABLE books(id int); CREATE TABLE loans(id int);',
  'sql-available-books': 'CREATE TABLE books(title text, available boolean);',
  'sql-email-index': 'CREATE TABLE contacts(email text);',
  'sql-insert-author': 'CREATE TABLE authors(id int, name text);',
  'sql-roadmap-filter-salary': 'CREATE TABLE employees(id int, name text, department text, salary int, manager_id int, commission int); INSERT INTO employees VALUES (1, \'Ada\', \'Engineering\', 80000, NULL, NULL), (2, \'Sam\', \'Engineering\', 90000, 1, 500), (3, \'Kai\', \'Sales\', 100000, 1, 100), (4, \'Mia\', \'Sales\', 60000, 3, NULL);',
  'sql-roadmap-distinct-departments': 'CREATE TABLE employees(department text); INSERT INTO employees VALUES (\'Engineering\'), (\'Sales\'), (\'Engineering\');',
  'sql-roadmap-average-salary': 'CREATE TABLE employees(salary int); INSERT INTO employees VALUES (80000), (90000), (100000), (60000);',
  'sql-roadmap-department-count': 'CREATE TABLE employees(department text); INSERT INTO employees VALUES (\'Engineering\'), (\'Sales\'), (\'Engineering\'), (\'Sales\');',
  'sql-roadmap-department-average': 'CREATE TABLE employees(department text, salary int); INSERT INTO employees VALUES (\'Engineering\', 80000), (\'Engineering\', 90000), (\'Sales\', 100000), (\'Sales\', 60000);',
  'sql-roadmap-second-highest-salary': 'CREATE TABLE employees(salary int); INSERT INTO employees VALUES (80000), (90000), (100000), (90000);',
  'sql-roadmap-employee-manager': 'CREATE TABLE employees(id int, name text, manager_id int); INSERT INTO employees VALUES (1, \'Ada\', NULL), (2, \'Sam\', 1), (3, \'Kai\', 1), (4, \'Mia\', 3);',
  'sql-roadmap-customers-without-orders': 'CREATE TABLE customers(id int, name text); CREATE TABLE orders(id int, customer_id int); INSERT INTO customers VALUES (1, \'Ana\'), (2, \'Kai\'); INSERT INTO orders VALUES (10, 1);',
  'sql-roadmap-running-total': 'CREATE TABLE sales(sale_date text, amount int); INSERT INTO sales VALUES (\'2026-01-02\', 100), (\'2026-01-03\', 150);',
  'sql-roadmap-monthly-growth': 'CREATE TABLE sales(month int, amount int); INSERT INTO sales VALUES (1, 250), (2, 100);',
  'sql-roadmap-top-three-per-group': 'CREATE TABLE employees(department text, name text, salary int); INSERT INTO employees VALUES (\'Engineering\', \'Ada\', 80000), (\'Engineering\', \'Sam\', 90000), (\'Engineering\', \'Kai\', 100000), (\'Sales\', \'Mia\', 60000);',
  'sql-roadmap-coalesce-null': 'CREATE TABLE employees(commission int); INSERT INTO employees VALUES (NULL), (500), (100), (NULL);',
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
