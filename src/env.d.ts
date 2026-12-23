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
declare module 'virtual:course' {
  const lectures: {
    number: number
    topic: string
    url: string
    ideas: { text: string; kind: import('./atlas/types').Kind; at: string }[]
  }[]
  export default lectures
}
