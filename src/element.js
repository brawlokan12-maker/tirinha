// <tirinha-comic src="story.json" art="manga"></tirinha-comic>
// Or the JSON inside: <tirinha-comic><script type="application/json">{...}</script></tirinha-comic>
import { render, fontURLs, TirinhaError } from './index.js'

const HERE = new URL('../fonts', import.meta.url).href

export class TirinhaComic extends HTMLElement {
  static observedAttributes = ['src', 'art', 'format', 'fonts']
  #story = null
  #turn = 0
  /** The story, as an object. Setting it draws the page. */
  get story() {
    return this.#story
  }
  set story(value) {
    this.#story = value
    this.#turn++
    this.#draw()
  }
  connectedCallback() {
    this.#load()
  }
  attributeChangedCallback(name) {
    if (this.isConnected) name === 'src' ? this.#load() : this.#draw()
  }
  async #load() {
    const turn = ++this.#turn,
      src = this.getAttribute('src'),
      inside = this.querySelector('script[type="application/json"]')
    try {
      if (src) {
        const answer = await fetch(src)
        if (!answer.ok) throw new Error(`${src}: ${answer.status}`)
        const story = await answer.json()
        if (turn !== this.#turn) return
        this.#story = story
      } else if (inside && !this.#story) this.#story = JSON.parse(inside.textContent)
      this.#draw()
    } catch (error) {
      if (turn === this.#turn) this.#fail(error)
    }
  }
  #draw() {
    if (!this.#story || !this.isConnected) return
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' }),
      read = k => this.getAttribute(k) ?? undefined
    try {
      const svg = render(this.#story, { style: read('art'), format: read('format') })
      this.#useFonts(fontURLs(read('fonts') ?? HERE))
      root.innerHTML = `<style>:host{display:block}svg{display:block;width:100%;height:auto}</style>${svg}`
      this.dispatchEvent(new CustomEvent('draw'))
    } catch (error) {
      this.#fail(error)
    }
  }
  // A font inside a shadow root does not load, so it goes to the document, once.
  #useFonts(fonts) {
    for (const [name, url] of Object.entries(fonts)) {
      const family = 'tirinha-' + name
      if ([...document.fonts].some(f => f.family.replace(/"/g, '') === family)) continue
      document.fonts.add(new FontFace(family, `url("${url}")`))
    }
  }
  #fail(error) {
    this.dispatchEvent(new CustomEvent('error', { detail: error }))
    console.error(error instanceof TirinhaError ? error.message : error)
  }
}
if (!customElements.get('tirinha-comic')) customElements.define('tirinha-comic', TirinhaComic)
