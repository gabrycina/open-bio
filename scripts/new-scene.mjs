// npm run new-scene -- <slug>
// Copies src/scenes/_template to a new folder. If the slug belongs to an open lesson, its
// title, chapter, summary and keywords are filled in from the prompt.
import { cp, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { format, resolveConfig } from 'prettier'
import { frontMatter } from '../build/catalog-plugin.ts'

const slug = process.argv[2]
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? '')) {
  console.error('Usage: npm run new-scene -- <slug>, for example hemoglobin-sickle-cell')
  process.exit(1)
}
const folder = `src/scenes/${slug}`,
  prompt = `prompts/intro-to-bio/open/${slug}.md`
if (existsSync(folder)) {
  console.error(`${folder} already exists.`)
  process.exit(1)
}
await cp('src/scenes/_template', folder, { recursive: true })
let code = (await readFile(`${folder}/scene.ts`, 'utf8')).replace("'_template'", JSON.stringify(slug))
if (existsSync(prompt)) {
  const lesson = frontMatter(await readFile(prompt, 'utf8'))
  for (const key of ['title', 'chapter', 'summary', 'keywords'])
    code = code.replace(
      new RegExp(`${key}: (\\[.*?\\]|'.*?'),`),
      () => `${key}: ${JSON.stringify(lesson[key])},`,
    )
}
const file = `${folder}/scene.ts`
await writeFile(file, await format(code, { ...(await resolveConfig(file)), filepath: file }))
console.log(`Created ${folder}. Next: npm run dev, then open /scene/${slug}`)
