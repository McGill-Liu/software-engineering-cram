import React from "react";
import { Draw, drawings } from "./Draw";
import { Figure, Question, Solution } from "./Materials";
import { lessons } from "./data";
import source from "./source.json";

const outline = source[1].map((page) => page.split("\n"));
export const kinds = ["填空", "简答"];
// 保留原题号及本机标记。同页的两个 7 页题按原来的知识点顺序排列。
const blankPages = [2, 3, 7, 10, 14, 22, 24, 27, 28, 29, 35, 36];
const blanks = blankPages
  .flatMap((p) => {
    const rows = outline[p - 1];
    const pairs = rows.flatMap((text, i) => {
      if (!text.includes("___") || text.includes("（维护）")) return [];
      const a = rows[i + 1].replace(/^答：/, "").trim();
      return [{ q: text.replace(/_[_ ]+_/g, "____"), a, p, t: 0 }];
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
  id: "extra-" + i,
  t: i === 0 ? 0 : 1,
}));
import { fillNotes, shortNotes, byId } from "./explanations";

export const deck = [
  ...blanks,
  extra[0],
  ...ranges.map((range, i) => ({ ...sample(range), id: "1-" + (i + 9), t: 1 })),
  ...extra.slice(1),
];

const concise = {
  "1-10":
    "瀑布模型依次完成各阶段，后一阶段依赖前一阶段的成果。\n快速原型模型先做出能运行的原型，通过用户反馈确定需求。\n增量模型将产品分成若干构件，逐步开发和交付。",
  "1-22":
    "假设两类错误被发现的比例相近。植入 Nt 个错误，查出 nt 个植入错误和 n 个原有错误。\n估计原有错误总数 N ≈ Nt × n ÷ nt。\n估计剩余错误数 ≈ N − n。",
  "extra-2":
    "设两组各发现 E₁、E₂ 个错误，重复发现 E₀ 个。\n原有错误总数约为 E₁ × E₂ ÷ E₀。\n尚未发现的错误数约为总数减去（E₁ ＋ E₂ − E₀）。",
};
function reference(card) {
  if (card.p === 16) return outline[15].slice(3, 6).join("\n");
  if (card.p === 17)
    return "按数值范围分三类。有效类为 1 至 5 的整数，无效类为小于 1 的整数、大于 5 的整数。\n按输入个数再列两个无效类，即无输入和一次输入两个或更多整数。";

  if (card.t === 0 && card.q.includes("三个模型"))
    return card.a
      .split("、")
      .map((x) => x.split("（")[0])
      .join("、");
  if (concise[card.id]) return concise[card.id];
  return card.a
    .replace(/^答\s*[：:]\s*/gm, "")
    .replace(/I\/[0O]/g, "I/O")
    .replace(
      /(?:\n|^)(?:也可能是具体数据|参考第2次|参见第2次|计算方法如下).*$/gm,
      "",
    )
    .replace(/（(?:也可|也可用|其[他它]).*?）/g, "")
    .replace(/\n(优点|缺点)[：:]?\n/g, "\n$1　")
    .replace(
      /\n(瀑布模型|增量式|非增量式|自顶向下集成|自底向上集成)\n/g,
      "\n$1　",
    )
    .trim();
}

function Parts({ items }) {
  const [selected, choose] = React.useState(0);
  if (!items.length) return null;
  return (
    <div className="tutor">
      {items.length > 1 && (
        <div className="parts">
          {items.map((x, i) => (
            <button
              key={x.id}
              aria-pressed={i === selected}
              onClick={() => choose(i)}
            >
              {x.q.split(/·/).at(-1).trim()}
            </button>
          ))}
        </div>
      )}
      <Draw key={items[selected].id} card={items[selected]} shown />
    </div>
  );
}
function Worked({ index, page, shown }) {
  const steps = drawings.filter((x) => x.p === -index - 1);
  const [guided, start] = React.useState(false);
  const physical = { 25: 221157, 27: 746672, 50: 782166 };
  return (
    <>
      <Question n={page} pic={physical[page]} />
      {steps.length > 0 && !shown && (
        <>
          <button
            className="tutorToggle"
            aria-expanded={guided}
            onClick={() => start(!guided)}
          >
            {guided ? "收起画图提示" : "需要提示？跟着画"}
          </button>
        </>
      )}
      {steps.length > 0 && (
        <div hidden={shown || !guided}>
          <Parts items={steps} />
        </div>
      )}
    </>
  );
}
function WorkedAnswer({ index, page }) {
  const lesson = lessons[index];
  const steps = drawings.filter((x) => x.p === -index - 1);
  const end = (lessons[index + 1]?.[0] || 52) - 1;
  const calc = {
    46: lesson[7].split("\n").slice(0, 3),
    50: lesson[7].split("\n").slice(0, 2),
    35: lesson[7].split("\n").slice(0, 2),
  };
  return (
    <>
      <div className="resultBlock">
        <h3>参考答案</h3>
        <Solution
          n={page}
          answer={lesson[7]}
          ansPic={{ 7: 175759, 18: 193805, 32: 760381 }[page]}
        />
      </div>
      <div className="reasonBlock">
        <h3>解析</h3>
        <p>{lesson[6]}</p>
        {calc[page]?.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {steps.length > 0 && <Parts items={steps} />}
        <p className="caution">
          <b>易错点　</b>
          {lesson[8]}
        </p>
        <details>
          <summary>基础概念与例子</summary>
          <p>{lesson[4]}</p>
          <p>{lesson[5]}</p>
        </details>
        <details>
          <summary>
            对照课件原页 · 第 {page}–{end} 页
          </summary>
          {Array.from({ length: end - page + 1 }, (_, i) => (
            <Figure key={i} page={page + i} />
          ))}
        </details>
      </div>
    </>
  );
}
export function Quiz({ card, shown, reveal, page, optional }) {
  const explanation =
    byId[card.id] ||
    (card.t === 0 ? fillNotes[+card.id.split("-")[1]] : shortNotes[page]);
  return (
    <>
      <div className="promptBlock">
        <div className="promptHeader">
          <h3>题干</h3>
          <small>
            第{card.p < 0 ? "二" : "三"}次线下课 · 第 {page} 页
          </small>
        </div>
        {optional && <small>选做 · 提纲第 21 页排除基本路径测试</small>}
        {card.p > 0 ? (
          <h2>
            {card.q
              .replace(/类-?&-?对象/g, "类与对象")
              .replaceAll("模 块", "模块")
              .replace(/\s+）/g, "）")}
          </h2>
        ) : (
          <Worked index={-card.p - 1} page={page} shown={shown} />
        )}
      </div>
      <details className="draft">
        <summary>我的作答</summary>
        <textarea
          aria-label="我的作答"
          placeholder="在这里写答案，切题后清空"
        />
      </details>
      <button aria-expanded={shown} className="primary reveal" onClick={reveal}>
        {shown ? "收起答案和解析" : "查看答案和解析"}
      </button>
      {shown && card.p < 0 && <WorkedAnswer page={page} index={-card.p - 1} />}
      {shown && card.p > 0 && (
        <>
          <div className="resultBlock">
            <h3>参考答案</h3>
            <p>{reference(card)}</p>
          </div>
          <div className="reasonBlock">
            <h3>解析</h3>
            <p>{explanation}</p>
            <details>
              <summary>对照提纲原页 · 第 {page} 页</summary>
              <Figure page={page} book={1} />
            </details>
          </div>
        </>
      )}
    </>
  );
}
