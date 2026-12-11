import { defineArrayMember, defineField, defineType } from "sanity"
import { HtmlBodyInput } from "../components/HtmlBodyInput"

const FORMATS = ["Note", "Essay", "Guide", "Playbook", "Update", "Research"]

/** Legacy fields from the first version of this schema stay readable, but only show while they still hold data. */
const legacyHidden = ({ value }: { value?: unknown }) => !value

export const postType = defineType({
  name: "post",
  title: "Post",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "meta", title: "Details" },
    { name: "sidebar", title: "Sidebar & links" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    // ── Content ───────────────────────────────────────────────
    defineField({ name: "title", title: "Title", type: "string", group: "content", validation: (r) => r.required().max(120) }),
    defineField({ name: "slug", title: "Slug", type: "slug", group: "content", options: { source: "title", maxLength: 96 }, validation: (r) => r.required() }),
    defineField({
      name: "excerpt",
      title: "Description",
      type: "text",
      rows: 3,
      group: "content",
      description: "One or two sentences. Shown under the title and on cards.",
      validation: (r) => r.max(260),
    }),
    defineField({
      name: "coverImage",
      title: "Cover figure",
      type: "image",
      group: "content",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", title: "Alt text", type: "string" }),
        defineField({ name: "caption", title: "Caption", type: "string", description: "Shown as “Fig. 1” under the image." }),
      ],
    }),
    defineField({
      name: "body",
      title: "Body (HTML)",
      type: "text",
      group: "content",
      description:
        "Pure HTML: h2/h3 headings (they build the contents sidebar), p, ul/ol, blockquote, table, img, figure. Use class=\"lede\" on the first paragraph, class=\"callout\" for boxed notes, class=\"pullquote\" for big quotes. Inline styles are stripped so the colour scheme stays consistent.",
      components: { input: HtmlBodyInput },
    }),

    // ── Details ───────────────────────────────────────────────
    defineField({ name: "subject", title: "Subject", type: "reference", to: [{ type: "subject" }], group: "meta" }),
    defineField({ name: "format", title: "Format", type: "string", group: "meta", options: { list: FORMATS }, initialValue: "Note" }),
    defineField({ name: "writer", title: "Author", type: "reference", to: [{ type: "author" }], group: "meta" }),
    defineField({ name: "publishedAt", title: "Published at", type: "datetime", group: "meta", initialValue: () => new Date().toISOString() }),
    defineField({
      name: "readTime",
      title: "Read time override (minutes)",
      type: "number",
      group: "meta",
      description: "Leave empty to calculate automatically from the body.",
      validation: (r) => r.min(1).max(120).integer(),
    }),

    // ── Sidebar & links ───────────────────────────────────────
    defineField({
      name: "marginNotes",
      title: "Margin notes",
      type: "array",
      group: "sidebar",
      description: "Short asides shown in the right sidebar next to the article.",
      of: [
        defineArrayMember({
          type: "object",
          name: "marginNote",
          fields: [
            defineField({ name: "label", title: "Label", type: "string", initialValue: "Margin note" }),
            defineField({ name: "text", title: "Text", type: "text", rows: 3, validation: (r) => r.required() }),
          ],
          preview: { select: { title: "label", subtitle: "text" } },
        }),
      ],
    }),
    defineField({ name: "nextPost", title: "Up next", type: "reference", to: [{ type: "post" }], group: "sidebar", description: "Falls back to the newest other post." }),
    defineField({
      name: "relatedPosts",
      title: "Related reading",
      type: "array",
      group: "sidebar",
      of: [defineArrayMember({ type: "reference", to: [{ type: "post" }] })],
      validation: (r) => r.max(4),
      description: "Falls back to other posts in the same subject.",
    }),

    // ── SEO ───────────────────────────────────────────────────
    defineField({ name: "seoTitle", title: "SEO title", type: "string", group: "seo" }),
    defineField({ name: "seoDescription", title: "SEO description", type: "text", rows: 3, group: "seo" }),
    defineField({ name: "keywords", title: "Keywords", type: "array", of: [{ type: "string" }], group: "seo", options: { layout: "tags" } }),

    // ── Legacy (v1) ───────────────────────────────────────────
    defineField({ name: "htmlContent", title: "HTML Content (legacy)", type: "text", hidden: legacyHidden, description: "Old field. Copy into Body, then clear this." }),
    defineField({ name: "category", title: "Category (legacy)", type: "string", hidden: legacyHidden, description: "Old field. Pick a Subject instead." }),
    defineField({ name: "author", title: "Author (legacy)", type: "string", hidden: legacyHidden, description: "Old field. Pick an Author instead." }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", subtitle: "subject.title", legacy: "category", media: "coverImage" },
    prepare: ({ title, subtitle, legacy, media }) => ({ title, subtitle: subtitle || legacy, media }),
  },
})
