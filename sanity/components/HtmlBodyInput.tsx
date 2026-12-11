"use client"
import React, { useMemo, useState } from "react"
import { set, unset, type StringInputProps } from "sanity"
import { Button, Card, Flex, Stack, Text } from "@sanity/ui"

// Same palette the site uses, so the in-Studio preview matches /newsroom.
const PREVIEW_CSS = `
  body{margin:0;padding:24px;background:#000;color:#d4d4d8;font:17px/1.75 system-ui,sans-serif}
  h2,h3,h4{color:#fff;line-height:1.2;margin:2em 0 .6em}
  a{color:#ff4d00}
  blockquote{border-left:2px solid #ff4d00;margin:1.5em 0;padding:.25em 1.25em;color:#fff;font-size:1.25em}
  table{border-collapse:collapse;width:100%;font-size:14px}
  th,td{border:1px solid rgba(255,255,255,.1);padding:10px 12px;text-align:left}
  th{background:rgba(255,255,255,.04);color:#fff}
  img{max-width:100%}
  .callout{border:1px solid rgba(255,77,0,.4);background:rgba(255,77,0,.06);padding:16px 20px}
`

/**
 * Body editor: a roomy monospace HTML box with a live preview tab.
 * The value is still stored as a plain string, so Claude output pastes straight in.
 */
export function HtmlBodyInput(props: StringInputProps) {
  const { value = "", onChange, readOnly } = props
  const [tab, setTab] = useState<"code" | "preview">("code")
  const srcDoc = useMemo(() => `<style>${PREVIEW_CSS}</style>${value}`, [value])

  return (
    <Stack space={3}>
      <Flex gap={2} align="center">
        <Button text="HTML" mode={tab === "code" ? "default" : "bleed"} tone={tab === "code" ? "primary" : "default"} onClick={() => setTab("code")} fontSize={1} />
        <Button text="Preview" mode={tab === "preview" ? "default" : "bleed"} tone={tab === "preview" ? "primary" : "default"} onClick={() => setTab("preview")} fontSize={1} />
        <Text size={1} muted style={{ marginLeft: "auto" }}>
          {value.length.toLocaleString()} chars · ~{Math.max(1, Math.round(value.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 220))} min read
        </Text>
      </Flex>
      {tab === "code" ? (
        <Card border radius={2} padding={0}>
          <textarea
            value={value}
            readOnly={readOnly}
            spellCheck={false}
            onChange={(e) => onChange(e.currentTarget.value ? set(e.currentTarget.value) : unset())}
            style={{ width: "100%", minHeight: 520, padding: 16, border: 0, outline: 0, resize: "vertical", background: "transparent", color: "inherit", font: "13px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace", boxSizing: "border-box" }}
          />
        </Card>
      ) : (
        <Card border radius={2} padding={0} style={{ overflow: "hidden" }}>
          <iframe title="Body preview" sandbox="" srcDoc={srcDoc} style={{ width: "100%", height: 620, border: 0, background: "#000" }} />
        </Card>
      )}
    </Stack>
  )
}
