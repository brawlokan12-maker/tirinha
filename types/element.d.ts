import type { Story } from './index.js'
export class TirinhaComic extends HTMLElement {
  /** The story, as an object. Setting it draws the page. */
  story: Story | null
}
declare global {
  interface HTMLElementTagNameMap { 'tirinha-comic': TirinhaComic }
}
