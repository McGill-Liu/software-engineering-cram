import React from "react";
import { drawings } from "./Draw";
import { Figure, Question, Solution } from "./Materials";
import { lessons } from "./data";
import source from "./source.json";

const outline = source[1].map((page) => page.split("\n"));
export const kinds = ["填空", "简答", "问答"];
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
      .replace(/^答：\s*/, "")
      .trim(),
  };
}
const extra = [
  [2, "软件工程从管理和技术两个方面研究怎样更好地开发和____软件。", "维护"],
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
function caseStudy(i, t, j) {
  const p = lessons[i - 1][0];
  return {
    id: t + "-" + j,
    p: -i,
    t,
    q: source[0][p - 1].split("\n")[0].split(" 首先")[0],
  };
}
const short = [1, 2, 3, 6, 8, 10, 11, 17, 18].map((i, j) => caseStudy(i, 1, j));
const long = [4, 5, 7, 9, 12, 14, 15, 16, 19, 13].map((i, j) =>
  caseStudy(i, 2, j),
);
export const deck = [
  ...blanks,
  ...short,
  ...ranges.map((r, i) => ({
    ...sample(r),
    id: "1-" + (i + short.length),
    t: 1,
  })),
  ...long,
  ...drawings,
];
export const supplements = extra;
export function Quiz({ card, shown, reveal }) {
  const index = -card.p - 1;
  const page = card.p < 0 ? lessons[index][0] : card.p;
  return (
    <>
      {card.p < 0 && (
        <Question n={page} pic={{ 25: 221157, 27: 746672, 50: 782166 }[page]} />
      )}
      <textarea
        aria-label="我的作答"
        placeholder={
          card.t === 0
            ? "按顺序写出空缺的词，也可以先默背"
            : card.t === 1
              ? "写下要点，或先口述一遍"
              : "写下推导、用例或作图思路，也可以在纸上作答"
        }
      />
      {shown ? (
        card.p < 0 ? (
          <Solution
            n={page}
            answer={lessons[index][7]}
            end={(lessons[index + 1]?.[0] || 52) - 1}
            ansPic={{ 7: 175759, 18: 193805, 32: 760381 }[page]}
          />
        ) : (
          <div className="note">
            <b>提纲参考答案</b>
            <p>{card.a}</p>
            {card.p === 20 && (
              <p>若问剩余数，还要从估算总数中减去已发现的原有错误数。</p>
            )}
          </div>
        )
      ) : (
        <button className="primary reveal" onClick={reveal}>
          揭晓答案
        </button>
      )}
      {shown && card.p > 0 && (
        <Figure
          page={page}
          book={1}
          name={"第三次线下课 · 第 " + page + " 页"}
        />
      )}
    </>
  );
}
