export type Method = { name: string; time?: string; space?: string }
export interface Problem {
  id: string
  language: string
  category: string
  subcategory: string
  title: string
  question: string
  input: string
  output: string
  solution: string
  difficulty?: 'Easy' | 'Medium'
  priority?: number
  approach?: Method
  alternatives?: (Method & { id: string; solution: string })[]
  tables?: {
    name: string
    columns: string[]
    rows: (string | number | null)[][]
  }[]
}

export const languages = ['Python', 'SQL', 'Java', 'C', 'C++', 'JavaScript']
export const basic = 'Basic'
export const blind75 = 'DSA · Blind 75'
export const cognizant = 'Cognizant Practice'
export const isCollection = (name: string) => name === basic || name === blind75 || name === cognizant
const files = import.meta.glob<Problem[]>('./problems/**/*.json', {
  eager: true,
  import: 'default',
})
export const library = Object.values(files).flat()
export const cognizantPrograms = library.filter((p) => p.category === cognizant).sort((a, b) => a.priority! - b.priority!)
export const basicPrograms = library.filter((p) => p.category === basic)
export const starters = basicPrograms
  .filter((p) => p.priority)
  .sort((a, b) => a.priority! - b.priority!)
export const initial = library.find((p) => p.id === 'python-fibonacci-series')!
export const programs = (language: string) =>
  library.filter((p) => p.language === language && p.category !== cognizant)

export function approaches(p: Problem) {
  return [
    { id: 'default', name: 'Standard', ...p.approach, solution: p.solution },
    ...(p.alternatives ?? []),
  ]
}
export function progressKey(p: Problem, method: string) {
  return method === 'default' ? p.id : p.id + ':' + method
}
