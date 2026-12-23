/// <reference types="vite/client" />
declare module 'virtual:open-lessons' {
  const lessons: import('./content/catalog').OpenLesson[]
  export default lessons
}
declare module 'virtual:pictures' {
  const pictures: Record<string, string>
  export default pictures
}
declare module 'virtual:packs' {
  const prints: Record<string, string>
  export default prints
}
declare module 'virtual:topics' {
  const topics: {
    id: string
    name: string
    area: string
    ideas: { text: string; kind: import('./atlas/types').Kind }[]
  }[]
  export default topics
}
