// npm run readme
// Rewrites the table of open lessons in README.md from the prompts that have no scene yet.
import { readFileSync, writeFileSync } from 'node:fs'
import { openLessons, sceneSlugs } from '../build/catalog-plugin.ts'
import { CHAPTERS } from '../src/content/chapters.ts'

const REPO = 'https://github.com/gabrycina/open-bio',
  done = new Set(sceneSlugs()),
  open = openLessons().filter((l) => !done.has(l.slug))
const rows = CHAPTERS.flatMap((c) =>
  open
    .filter((l) => l.chapter === c.id)
    .sort((a, b) => c.order.indexOf(a.slug) - c.order.indexOf(b.slug))
    .map(
      (l, i) =>
        `| ${i ? '' : c.title} | [${l.title}](prompts/intro-to-bio/open/${l.slug}.md) | ${l.scales[0].name} to ${l.scales.at(-1).name.toLowerCase()} | [#${l.issue}](${REPO}/issues/${l.issue}) |`,
    ),
)
const table = ['| Chapter | Lesson | Zoom | Claim |', '|---|---|---|---|', ...rows].join('\n'),
  readme = readFileSync('README.md', 'utf8')
writeFileSync(
  'README.md',
  readme.replace(/<!-- open -->[\s\S]*<!-- \/open -->/, () => `<!-- open -->\n${table}\n<!-- /open -->`),
)
console.log(`${open.length} open lessons`)
