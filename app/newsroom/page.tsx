import Link from "next/link";
import { client } from "../../sanity/lib/client";
import imageUrlBuilder from "@sanity/image-url";

const builder = imageUrlBuilder(client);
const urlFor = (source: any) => builder.image(source);

export const revalidate = 60;

export const metadata = {
  title: "Entrext Newsroom · Insights & Guides",
  description: "Playbooks, AI workflows, and founder insights from Entrext.",
  alternates: { canonical: "/newsroom" },
};

export default async function BrainPage() {
  const posts = await client.fetch(`*[_type == "post"] | order(coalesce(publishedAt, _createdAt) desc) {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    coverImage,
    category,
    author,
    publishedAt,
    _createdAt
  }`);

  return (
    <main className="min-h-screen max-w-5xl mx-auto px-6 py-24">
      <header className="mb-14">
        <p className="text-xs uppercase tracking-widest opacity-60 mb-3 font-mono">Entrext Newsroom</p>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Insights, Playbooks & Research</h1>
        <p className="text-lg opacity-75 max-w-2xl">Deep dives on product velocity, AI workflows, and building modern companies.</p>
      </header>

      {posts.length === 0 ? (
        <p className="opacity-60">No articles published yet.</p>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {posts.map((post: any) => (
            <Link
              key={post._id}
              href={`/newsroom/${post.slug}`}
              className="group block rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden hover:border-white/25 transition"
            >
              {post.coverImage && (
                <div className="aspect-[16/9] w-full overflow-hidden bg-black/40">
                  <img
                    src={urlFor(post.coverImage).width(800).height(450).url()}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-center gap-3 text-xs opacity-60 font-mono mb-3">
                  {post.category && <span className="uppercase">{post.category}</span>}
                  <span>{new Date(post.publishedAt || post._createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                </div>
                <h2 className="text-xl font-semibold mb-2 group-hover:underline">{post.title}</h2>
                {post.excerpt && <p className="text-sm opacity-75 line-clamp-3">{post.excerpt}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
