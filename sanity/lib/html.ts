import sanitizeHtml from "sanitize-html"

export type TocItem = { id: string; text: string; level: 2 | 3 }

export type ProcessedBody = {
  html: string
  toc: TocItem[]
  words: number
  readMinutes: number
}

const ALLOWED_TAGS = [
  "h2", "h3", "h4", "p", "br", "hr", "a", "strong", "em", "b", "i", "u", "s", "mark", "small", "sub", "sup", "code", "pre", "kbd",
  "ul", "ol", "li", "blockquote", "figure", "figcaption", "img",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "colgroup", "col",
  "div", "span", "aside", "details", "summary", "dl", "dt", "dd",
]

const stripTags = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 64) || "section"

/**
 * Sanitise → promote h1 to h2 → give h2/h3 stable ids → collect the contents list →
 * wrap tables so they scroll on phones. Inline styles are dropped on purpose: the colour
 * scheme comes from `.newsroom-prose` only.
 */
export function processBody(raw: string | null | undefined): ProcessedBody {
  const source = (raw || "").replace(/<h1(\s|>)/gi, "<h2$1").replace(/<\/h1>/gi, "</h2>")

  const clean = sanitizeHtml(source, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      th: ["colspan", "rowspan", "scope", "align"],
      td: ["colspan", "rowspan", "align"],
      col: ["span"],
      "*": ["class", "id"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    transformTags: {
      a: (tagName, attribs) => {
        const external = /^https?:\/\//i.test(attribs.href || "")
        return { tagName, attribs: external ? { ...attribs, target: "_blank", rel: "noopener noreferrer" } : attribs }
      },
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
    },
  })

  const toc: TocItem[] = []
  const used = new Map<string, number>()

  const withIds = clean.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (_m, level: string, attrs: string, inner: string) => {
    const text = stripTags(inner)
    if (!text) return _m
    let id = slugify(text)
    const n = used.get(id) ?? 0
    used.set(id, n + 1)
    if (n > 0) id = `${id}-${n + 1}`
    toc.push({ id, text, level: Number(level) as 2 | 3 })
    const cleanedAttrs = attrs.replace(/\sid="[^"]*"/i, "")
    return `<h${level}${cleanedAttrs} id="${id}">${inner}</h${level}>`
  })

  const html = withIds
    .replace(/<table/gi, '<div class="table-wrap"><table')
    .replace(/<\/table>/gi, "</table></div>")

  const words = stripTags(clean).split(/\s+/).filter(Boolean).length
  return { html, toc, words, readMinutes: Math.max(1, Math.round(words / 220)) }
}
