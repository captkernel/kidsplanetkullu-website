// Minimal, dependency-free text extraction for the PDFs this site publishes (Chrome/Skia "Save as
// PDF" output: Flate-compressed content streams, fonts with ToUnicode CMaps). Good enough to search
// a PDF for banned words and figures; not a general PDF parser.
//   import { pdfText } from "./pdf-text.mjs";   pdfText(buffer) -> string
//   node scripts/pdf-text.mjs file.pdf          prints the text
import { inflateSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

function objects(src) {
  const map = new Map();
  for (const m of src.matchAll(/(\d+) 0 obj([\s\S]*?)endobj/g)) map.set(m[1], m[2]);
  return map;
}

function streamOf(body) {
  const s = body.indexOf("stream");
  const e = body.lastIndexOf("endstream");
  if (s < 0 || e < 0) return null;
  let start = s + "stream".length;
  if (body[start] === "\r") start++;
  if (body[start] === "\n") start++;
  const raw = Buffer.from(body.slice(start, e), "latin1");
  if (!/\/FlateDecode/.test(body.slice(0, s))) return raw.toString("latin1");
  try {
    return inflateSync(raw).toString("latin1");
  } catch {
    try {
      return inflateSync(raw.subarray(0, raw.length - 1)).toString("latin1");
    } catch {
      return "";
    }
  }
}

const hexToStr = (h) => {
  let s = "";
  for (let i = 0; i + 3 < h.length + 1; i += 4) s += String.fromCodePoint(parseInt(h.slice(i, i + 4), 16));
  return s;
};

function parseCMap(text) {
  const map = new Map();
  let width = 1;
  const cs = text.match(/begincodespacerange\s*<([0-9a-fA-F]+)>/);
  if (cs) width = cs[1].length / 2;
  for (const block of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g))
    for (const m of block[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) map.set(parseInt(m[1], 16), hexToStr(m[2]));
  for (const block of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const m of block[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<([0-9a-fA-F]+)>|\[([^\]]*)\])/g)) {
      const lo = parseInt(m[1], 16);
      const hi = parseInt(m[2], 16);
      if (m[4]) {
        const base = parseInt(m[4], 16);
        for (let c = lo; c <= hi; c++) map.set(c, String.fromCodePoint(base + (c - lo)));
      } else {
        const items = [...m[5].matchAll(/<([0-9a-fA-F]+)>/g)].map((x) => hexToStr(x[1]));
        items.forEach((u, i) => map.set(lo + i, u));
      }
    }
  }
  return { map, width };
}

export function pdfText(buf) {
  const src = buf.toString("latin1");
  const objs = objects(src);
  // Font resource names -> ToUnicode maps, gathered from every /Font << ... >> dictionary.
  const fonts = new Map();
  for (const body of objs.values()) {
    for (const fd of body.matchAll(/\/Font\s*<<([^>]*)>>/g)) {
      for (const m of fd[1].matchAll(/\/([^\s/]+)\s+(\d+) 0 R/g)) {
        const font = objs.get(m[2]) || "";
        const tu = font.match(/\/ToUnicode\s+(\d+) 0 R/);
        if (tu && objs.has(tu[1])) fonts.set(m[1], parseCMap(streamOf(objs.get(tu[1])) || ""));
      }
    }
  }
  const decode = (bytes, font) => {
    if (!font) return bytes;
    let s = "";
    for (let i = 0; i < bytes.length; i += font.width) {
      let code = 0;
      for (let k = 0; k < font.width; k++) code = code * 256 + (bytes.charCodeAt(i + k) || 0);
      s += font.map.get(code) ?? "";
    }
    return s;
  };
  const literal = (s) =>
    s.replace(/\\([nrtbf()\\]|[0-7]{1,3})/g, (_, c) =>
      /^[0-7]+$/.test(c) ? String.fromCharCode(parseInt(c, 8)) : { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" }[c] ?? c
    );

  let out = "";
  for (const body of objs.values()) {
    const at = body.indexOf("stream");
    if (at < 0) continue;
    const dict = body.slice(0, at);
    // Only page and form content: skip images, fonts and CMaps.
    if (/\/Subtype\s*\/Image|\/Length1|\/FontFile|CMapName/.test(dict)) continue;
    const content = streamOf(body);
    if (!content || !/\bBT\b/.test(content) || !/\bT[jJ]\b/.test(content)) continue;
    let font = null;
    const tokens = content.matchAll(/\/([^\s/<>\[\]()]+)\s+[-\d.]+\s+Tf|<([0-9a-fA-F\s]*)>|\(((?:\\.|[^\\)])*)\)|\b(Td|TD|T\*|Tm|ET|')\b|\[|\]\s*TJ/g);
    for (const t of tokens) {
      if (t[1]) font = fonts.get(t[1]) || null;
      else if (t[2] !== undefined) out += decode(Buffer.from(t[2].replace(/\s/g, ""), "hex").toString("latin1"), font);
      else if (t[3] !== undefined) out += decode(literal(t[3]), font);
      else if (t[4]) out += " ";
    }
    out += "\n";
  }
  return out.replace(/[ \t]+/g, " ");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log(pdfText(readFileSync(process.argv[2])));
}
