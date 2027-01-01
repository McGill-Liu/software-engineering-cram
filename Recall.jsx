import React from "react";
import { Pad } from "./Draw";
import { Figure, Question } from "./Materials";

import source from "./source.json";

const outline = source[1].map((page) => page.split("\n"));

// 保留原题号及本机标记。同页的两个 7 页题按原来的知识点顺序排列。
const blankPages = [2, 3, 7, 10, 14, 22, 24, 27, 28, 29, 35, 36];
const blanks = blankPages
  .flatMap((p) => {
    const rows = outline[p - 1];
    const pairs = rows.flatMap((text, i) => {
      if (!text.includes("___") || text.includes("（维护）")) return [];
      const a = rows[i + 1].replace(/^答：/, "").trim();
      return [{ q: text.replace(/_[_ ]+_/g, "____"), a, p, line: i, t: 0 }];
    });
    if (p === 7) [pairs[1], pairs[2]] = [pairs[2], pairs[1]];
    return pairs;
  })
  .map((x, i) => ({ ...x, id: "0-" + i }));

// 页号、首行、截止行。保留样题的完整作答要求。
const ranges = [
  [5, 1],
  [6, 1],
  [8, 1, 4],
  [11, 3, 6],
  [11, 6, 11],
  [11, 11],
  [12, 1],
  [15, 1, 3],
  [15, 3],
  [16, 1],
  [17, 1],
  [18, 1],
  [19, 1],
  [20, 1, 3],
  [23, 1],
  [25, 1, 3],
  [25, 3],
  [26, 1],
  [30, 1],
  [32, 1],
  [34, 1],
  [37, 1],
  [38, 1],
];
function sample([p, start, end]) {
  const [q, ...body] = outline[p - 1].slice(start, end);
  return {
    p,
    q,
    line: start,
    a: body
      .join("\n")
      .replace(/^答（.*?）[：:]?\s*/gm, "")
      .replace(/^答：\s*/, "")
      .trim(),
  };
}
const extra = [
  [
    2,
    outline[1][6].split("（")[0].replace(/_+/g, "____"),
    outline[1][6].split("（")[1].replace("）", ""),
  ],
  [8, 4],
  [20, 3, 5],
  [31, 1],
  [33, 1, 8],
  [33, 8],
].map((row, i) => ({
  ...(i === 0 ? { p: row[0], q: row[1], a: row[2] } : sample(row)),
  line: i === 0 ? 6 : row[1],
  id: "extra-" + i,
  t: i === 0 ? 0 : 1,
}));

export const deck = [
  ...blanks,
  extra[0],
  ...ranges.map((range, i) => ({ ...sample(range), id: "1-" + (i + 9), t: 1 })),
  ...extra.slice(1),
];
// 对照原页按题切分。每个数字是本题在课件正文中的起始行号。
const splitPages = {
  2: [4, 6],
  3: [5, 7],
  7: [6, 8, 10],
  10: [7, 9, 11, 13],
  14: [5, 7, 9, 11],
  24: [5, 7],
  36: [5, 7],
  8: [1, 4],
  11: [1, 3, 6, 11],
  15: [1, 3],
  20: [1, 3],
  25: [1, 3],
  33: [1, 8],
};
export function segment(card) {
  const order = splitPages[card.p];
  if (!order) return null;
  const slot = order.indexOf(card.line);
  if (slot < 0) throw Error("课件分题位置错误 " + card.id);
  return "./slides/by-question/" + card.p + "-" + slot + ".webp";
}
const answerPages = {
  1: [2],
  3: [4],
  5: [6],
  7: [8, 9, 10, 15, 16, 17],
  18: [19],
  20: [21],
  22: [23, 24],
  25: [26],
  27: [29],
  30: [31],
  32: [33, 34],
  35: [36],
  37: [38, 39],
  40: [41],
  42: [43],
  44: [45],
  46: [47],
  48: [49],
  50: [51],
};
const diagramOnly = [18, 22, 30, 32];
const handDraw = [7, 18, 22, 27, 30, 32, 37, 48, 50];
function originalAnswer(page) {
  const raw = source[0][page].replace(/^答\s*[：:]?\s*/, "");
  if (page === 7) return "数据流图见第 8–10 页，E-R 图见第 15–17 页。";
  if (page === 50) return raw.split(/\s+0\s+1\s+2/)[0];
  if (page === 27)
    return (
      source[0][26]
        .split("。")
        .at(-1)
        .trim()
        .replace(/\s+然后/, "，然后") + "。"
    );
  if (page === 48)
    return raw
      .replace(/（.*?）/, "")
      .replace(/(学生|教师|课程|还可根据)/g, "\n$1")
      .replace(/(本科生|硕士生|博士生)/g, "\n$1")
      .trim();
  if (page === 37)
    return raw.split(/\s+e\d+e/)[0].replace(/\s+(\d\.)/g, "\n$1");
  if (page === 46)
    return raw.replace(/。\s*/g, "。\n").replace(/\s*（2）/, "\n（2）");
  if (page === 42)
    return raw
      .replace(/\s*（(\d+)）/g, "\n（$1）")
      .replace(/\s+(三个等价类|有效等价类|测试数据|（1）)/g, "\n$1")
      .replace(/。\s+/g, "。\n");
  return raw
    .replace(
      /\s*(特别注意|理由|使两个|输入少于|输入多于|输入恰好|测试数据|应该使用|可根据|还可以|不选|选用|可分为|校内电话号码=|校外电话号码=|本市号码=|外地号码=)/g,
      "\n$1",
    )
    .replace(/；\s*/g, "；\n")
    .replace(/。\s+/g, "。\n")
    .trim();
}
function Answer({ card, page }) {
  const original = card.p < 0;
  const text = original ? originalAnswer(page) : card.a;
  const file = original ? null : segment(card);
  return (
    <div className="resultBlock">
      <h3>参考答案</h3>
      {(!original || !diagramOnly.includes(page)) && (
        <p>
          {text
            .replace(/^答[（(].*?[）)][：:]?\s*/, "")
            .replace(/^答[：:]\s*/gm, "")
            .replace(/I\/0/g, "I/O")
            .replace(/也可能是具体数据.*$/gm, "")
            .trim()}
        </p>
      )}
      {original ? (
        answerPages[page].map((p) => <Figure key={p} page={p} />)
      ) : (
        <Figure
          page={page}
          book={1}
          file={file || undefined}
          name={"复习提纲 · 第 " + page + " 页" + (file ? "（本题截图）" : "")}
        />
      )}
    </div>
  );
}
export function Quiz({ card, shown, reveal, page }) {
  const [text, write] = React.useState(
    () => localStorage.getItem("se.draft." + card.id) || "",
  );
  const [pen, draw] = React.useState(false);
  const canDraw = card.p < 0 && handDraw.includes(page);
  return (
    <>
      <div className="promptBlock">
        <div className="promptHeader">
          <h3>题干</h3>
          <small>
            第{card.p < 0 ? "二" : "三"}次线下课 · 第 {page} 页
          </small>
        </div>
        {card.p < 0 ? (
          <Question
            n={page}
            pic={{ 25: 221157, 27: 746672, 50: 782166 }[page]}
          />
        ) : (
          <h2>
            {card.q
              .replace(/类-?&-?对象/g, "类与对象")
              .replaceAll("模 块", "模块")}
          </h2>
        )}
      </div>
      <div className="writeArea">
        {canDraw && (
          <div className="writeTabs">
            <button aria-pressed={!pen} onClick={() => draw(false)}>
              文字作答
            </button>
            <button aria-pressed={pen} onClick={() => draw(true)}>
              手绘作答
            </button>
          </div>
        )}
        <textarea
          aria-label="我的答案"
          hidden={pen}
          value={text}
          onChange={(e) => {
            write(e.target.value);
            localStorage.setItem("se.draft." + card.id, e.target.value);
          }}
          placeholder="在这里写下你的答案"
        />
        {canDraw && (
          <div hidden={!pen}>
            <Pad />
          </div>
        )}
      </div>
      <button className="primary reveal" aria-expanded={shown} onClick={reveal}>
        {shown ? "收起答案" : "揭露答案"}
      </button>
      {shown && <Answer card={card} page={page} />}
    </>
  );
}
