/**
 * One-off: replace the v1 newsroom posts with sample content in the new schema.
 * Run:  npx sanity exec scripts/seed-newsroom.ts --with-user-token
 * Idempotent: fixed _ids, createOrReplace. Back up first (sanity dataset export production).
 */
import { getCliClient } from "sanity/cli"

const client = getCliClient({ apiVersion: "2024-01-01" })

const OLD_POST_IDS = [
  "8w89fPeexUhHuYnaPHCPh8",
  "8w89fPeexUhHuYnaPHyGm4",
  "d517deb3-da36-4060-8c70-5001dc6200d8",
]

const slug = (current: string) => ({ _type: "slug", current })
const ref = (_ref: string) => ({ _type: "reference", _ref })

const BODY_ONE = `
<p class="lede">Most early-stage companies don't fail on ideas. They fail on the quiet weeks in between, when nobody is sure what to ship next. This note is a field guide to shipping through them.</p>
<h2>Start with the smallest shippable week</h2>
<p>A week is the right unit. A day is too short to learn anything, and a month hides drift. Pick one outcome a customer could notice by Friday, and cut everything that doesn't serve it.</p>
<div class="callout"><strong>Rule of thumb.</strong> If you can't describe the week's outcome in one sentence a customer would repeat, it isn't scoped yet.</div>
<h3>What counts as "shipped"</h3>
<ul>
<li>It is live where real users can reach it.</li>
<li>You can measure whether it worked.</li>
<li>You know what you'll do on Monday if it didn't.</li>
</ul>
<h2>A simple weekly cadence</h2>
<p>The cadence below is deliberately boring. Boring is what lets you notice when something is actually wrong.</p>
<table>
<caption>Weekly operating rhythm</caption>
<thead><tr><th>Day</th><th>Focus</th><th>Output</th><th>Owner</th></tr></thead>
<tbody>
<tr><td>Mon</td><td>Pick the one outcome</td><td>One-sentence goal</td><td>Founder</td></tr>
<tr><td>Tue–Thu</td><td>Build and talk to users</td><td>Working slice, 3 conversations</td><td>Whole team</td></tr>
<tr><td>Fri</td><td>Ship and review</td><td>Release note, one lesson</td><td>Founder</td></tr>
</tbody>
</table>
<blockquote class="pullquote">Speed is not typing faster. It is deciding sooner what not to build.</blockquote>
<h2>When the week goes wrong</h2>
<p>Some weeks nothing ships. Write down why in plain words, change one thing about the next week, and move on. The log of misses becomes the most useful document you own.</p>
`

const BODY_TWO = `
<p class="lede">An AI workflow is a repeatable path from messy input to a result you'd put your name on. Here is how to build one without drowning in tools.</p>
<h2>Define the input and the finish line</h2>
<p>Before touching any model, write down what goes in and what "good" looks like coming out. Most broken workflows skipped this step.</p>
<h2>Pick the thinnest stack that works</h2>
<p>Start with one prompt and one human check. Add a step only when you can name the failure it removes.</p>
<table>
<caption>Stack decisions</caption>
<thead><tr><th>Stage</th><th>Start with</th><th>Upgrade when</th></tr></thead>
<tbody>
<tr><td>Capture</td><td>A shared doc</td><td>Inputs arrive faster than you can read them</td></tr>
<tr><td>Draft</td><td>One prompt</td><td>Drafts need consistent structure</td></tr>
<tr><td>Review</td><td>You, 10 minutes</td><td>Review becomes the bottleneck</td></tr>
</tbody>
</table>
<h3>Keep a human in the loop</h3>
<p>Treat the model as a fast junior colleague: great at first drafts, unreliable at facts it can't see. Always check numbers, names and claims before they leave the building.</p>
<div class="callout"><strong>Checklist.</strong> Are the facts verified? Is the voice yours? Would you be comfortable if the customer saw the prompt?</div>
`

const BODY_THREE = `
<p class="lede">A founder's dictionary: the handful of terms that come up in every investor, advisor and customer conversation, in plain language.</p>
<h2>Traction</h2>
<p>Evidence that people want what you're building: usage, revenue, waitlists, or repeat conversations. Traction is not a feeling; it is something you can point to.</p>
<h2>Runway</h2>
<p>How many months you can operate before cash runs out. Divide cash in the bank by monthly net burn, then be honest about the assumptions.</p>
<h2>Product-market fit</h2>
<p>The point where the market pulls the product out of you. You'll know because demand outpaces your ability to serve it.</p>
<table>
<caption>Quick reference</caption>
<thead><tr><th>Term</th><th>One-line meaning</th></tr></thead>
<tbody>
<tr><td>Burn</td><td>Net cash spent per month</td></tr>
<tr><td>CAC</td><td>Cost to acquire one customer</td></tr>
<tr><td>Retention</td><td>Share of customers who stay</td></tr>
</tbody>
</table>
`

async function main() {
  const tx = client.transaction()

  // 1. Remove the v1 posts.
  for (const id of OLD_POST_IDS) {
    tx.delete(id)
    tx.delete(`drafts.${id}`)
  }

  // 2. Shared documents.
  tx.createOrReplace({ _id: "subject-playbooks", _type: "subject", title: "Playbooks", slug: slug("playbooks"), description: "Repeatable ways of working for early teams." })
  tx.createOrReplace({ _id: "subject-ai-workflows", _type: "subject", title: "AI Workflows", slug: slug("ai-workflows"), description: "Practical, low-ceremony uses of AI in a company." })
  tx.createOrReplace({ _id: "subject-founder-basics", _type: "subject", title: "Founder Basics", slug: slug("founder-basics"), description: "The vocabulary and mental models behind building a company." })
  tx.createOrReplace({ _id: "author-entrext-editorial", _type: "author", name: "Entrext Editorial", slug: slug("entrext-editorial"), role: "Entrext Newsroom", bio: "Notes from the team building Entrext." })

  // 3. Sample posts in the new shape (clearly samples: replace freely).
  const base = { _type: "post", writer: ref("author-entrext-editorial") }
  tx.createOrReplace({
    ...base,
    _id: "post-ship-through-the-quiet-weeks",
    title: "Shipping Through the Quiet Weeks",
    slug: slug("ship-through-the-quiet-weeks"),
    excerpt: "A field guide to keeping momentum when nobody is sure what to build next.",
    subject: ref("subject-playbooks"),
    format: "Playbook",
    publishedAt: "2026-12-11T09:00:00.000Z",
    body: BODY_ONE,
    marginNotes: [{ _key: "n1", _type: "marginNote", label: "Margin note", text: "Sample content: edit or delete this post in the Studio." }],
    nextPost: ref("post-build-your-first-ai-workflow"),
    relatedPosts: [{ _key: "r1", ...ref("post-founders-dictionary") }],
    seoTitle: "Shipping Through the Quiet Weeks · Entrext Newsroom",
    seoDescription: "A weekly cadence for shipping when the path is unclear.",
    keywords: ["shipping", "startups", "cadence"],
  })
  tx.createOrReplace({
    ...base,
    _id: "post-build-your-first-ai-workflow",
    title: "Build Your First AI Workflow",
    slug: slug("build-your-first-ai-workflow"),
    excerpt: "From messy input to a result you'd put your name on, with the thinnest stack that works.",
    subject: ref("subject-ai-workflows"),
    format: "Guide",
    publishedAt: "2026-12-10T09:00:00.000Z",
    body: BODY_TWO,
    marginNotes: [{ _key: "n1", _type: "marginNote", label: "Margin note", text: "Add a step only when you can name the failure it removes." }],
    nextPost: ref("post-founders-dictionary"),
    seoDescription: "How to build a reliable AI workflow without tool sprawl.",
    keywords: ["ai", "workflow", "founders"],
  })
  tx.createOrReplace({
    ...base,
    _id: "post-founders-dictionary",
    title: "A Founder's Dictionary",
    slug: slug("founders-dictionary"),
    excerpt: "The terms that come up in every investor, advisor and customer conversation, in plain language.",
    subject: ref("subject-founder-basics"),
    format: "Note",
    publishedAt: "2026-12-09T09:00:00.000Z",
    body: BODY_THREE,
    nextPost: ref("post-ship-through-the-quiet-weeks"),
    seoDescription: "Plain-language definitions of core startup terms.",
    keywords: ["startups", "glossary"],
  })

  const res = await tx.commit()
  console.log(`Committed ${res.results.length} operations`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
