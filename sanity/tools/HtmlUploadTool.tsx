"use client";
import React, { useState } from "react";
import { useClient } from "sanity";

export function HtmlUploadTool() {
  const client = useClient({ apiVersion: "2024-01-01" });
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const makeSlug = (str: string) =>
    str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 96);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setStatus("Publishing post...");

    try {
      const text = await file.text();

      if (file.name.toLowerCase().endsWith(".json")) {
        const parsed = JSON.parse(text);
        const items = Array.isArray(parsed) ? parsed : [parsed];
        const titles: string[] = [];

        for (const item of items) {
          const title = item.title || "Untitled Post";
          const slug = item.slug || makeSlug(title);
          await client.create({
            _type: "post",
            title,
            slug: { _type: "slug", current: slug },
            excerpt: item.excerpt || item.seoDescription || "",
            htmlContent: item.htmlContent || item.content || "",
            category: item.category || "Insights",
            author: item.author || "Manthan Gupta",
            publishedAt: item.publishedAt || new Date().toISOString(),
            seoTitle: item.seoTitle || title,
            seoDescription: item.seoDescription || item.excerpt || "",
            keywords: Array.isArray(item.keywords) ? item.keywords : [],
          });
          titles.push(title);
        }
        setStatus(`Published ${titles.length} post(s): ${titles.join(", ")}`);
      } else {
        const doc = new DOMParser().parseFromString(text, "text/html");
        doc.querySelectorAll("nav, header, footer, script, style").forEach((el) => el.remove());
        const h1 = doc.querySelector("h1")?.textContent?.trim();
        const metaTitle = doc.querySelector("title")?.textContent?.trim();
        const title = h1 || metaTitle || file.name.replace(/\.html?$/i, "");
        const slug = makeSlug(title);
        const seoDescription = doc.querySelector("meta[name=\"description\"]")?.getAttribute("content")?.trim() || "";
        const keywords = (doc.querySelector("meta[name=\"keywords\"]")?.getAttribute("content") || "").split(",").map((k) => k.trim()).filter(Boolean);
        const category = doc.querySelector("meta[name=\"category\"]")?.getAttribute("content")?.trim() || "Insights";
        const author = doc.querySelector("meta[name=\"author\"]")?.getAttribute("content")?.trim() || "Manthan Gupta";
        const firstP = doc.querySelector("p")?.textContent?.trim() || "";
        if (h1) doc.querySelector("h1")?.remove();
        const htmlContent = (doc.body?.innerHTML || text).trim();

        await client.create({
          _type: "post",
          title,
          slug: { _type: "slug", current: slug },
          excerpt: seoDescription || firstP.slice(0, 220),
          htmlContent,
          category,
          author,
          publishedAt: new Date().toISOString(),
          seoTitle: metaTitle || title,
          seoDescription,
          keywords,
        });
        setStatus(`Published "${title}"! Live at /newsroom/${slug}`);
      }
    } catch (err: any) {
      setStatus("Error: " + (err?.message || "Failed to upload file"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "60px auto", padding: 32, fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Upload Claude Blog File (.json or .html)</h1>
      <p style={{ opacity: 0.75, marginBottom: 24 }}>
        Drop a <code>.json</code> or <code>.html</code> file from Claude to publish directly to Entrext Newsroom.
      </p>
      <input
        type="file"
        accept=".json,.html,.htm"
        disabled={loading}
        onChange={handleFile}
        style={{ padding: 16, border: "2px dashed #666", borderRadius: 12, width: "100%", cursor: "pointer" }}
      />
      {status && (
        <div style={{ marginTop: 20, padding: 16, borderRadius: 8, background: "rgba(255,255,255,0.08)" }}>
          {status}
        </div>
      )}
    </div>
  );
}
