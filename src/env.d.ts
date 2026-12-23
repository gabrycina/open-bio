/// <reference types="vite/client" />
declare module 'virtual:open-lessons' {
  const lessons: import('./content/catalog').OpenLesson[]
  export default lessons
}
declare module 'virtual:pictures' {
  const pictures: Record<string, string>
  export default pictures
}
