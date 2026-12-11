import React from "react";
import { GlowBackground } from "@/src/components/layout/GlowBackground";
import { Navbar } from "@/src/components/layout/Navbar";
import { Footer } from "@/src/components/layout/Footer";
import { PostCard } from "@/src/components/newsroom/PostCard";
import { getAllPosts } from "@/sanity/lib/queries";

export const revalidate = 60;

export const metadata = {
  title: "Entrext Newsroom · Insights & Guides",
  description: "Playbooks, AI workflows, and founder insights from Entrext.",
  alternates: { canonical: "/newsroom" },
};

export default async function NewsroomPage() {
  const posts = await getAllPosts();

  return (
    <div className="bg-black">
      <GlowBackground />
      <Navbar />
      <main id="main" className="relative mx-auto max-w-6xl px-6 pb-32 pt-36">
        <header className="mb-16 max-w-3xl">
          <p className="mb-5 font-mono text-[10px] uppercase tracking-[0.3em] text-brand-orange">Entrext Newsroom</p>
          <h1 className="gradient-text mb-6 font-display text-5xl leading-[1.05] md:text-7xl">Insights, playbooks &amp; research.</h1>
          <p className="text-lg leading-relaxed text-zinc-400">Deep dives on product velocity, AI workflows, and building modern companies.</p>
        </header>

        {posts.length === 0 ? (
          <p className="text-zinc-500">No articles published yet.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, i) => (
              <PostCard key={post._id} post={post} priority={i < 3} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
