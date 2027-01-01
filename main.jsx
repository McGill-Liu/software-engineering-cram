import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Star,
} from "lucide-react";
import { deck, Quiz } from "./Recall";
import { lessons } from "./data";

import "./style.css";
import "./bank.css";

const originals = lessons.map(([p, , q], i) => ({
  id: "original-" + i,
  p: -i - 1,
  q,
  t: 5,
}));
// 提纲页码对应样题主题。第二次课中的其余练习保留原页标记。
// 仅按第三次课明确点名的第二次课例题归类。其余原题不按难度推断。
const markedPages = new Set([18, 27]);
const groups = [
  {
    name: "简答",
    count: "4 题",
    weight: 60,
    items: deck.filter((x) => x.t === 1),
  },
  {
    name: "问答",
    count: "1 题",
    weight: 30,
    items: originals.filter((x) => markedPages.has(lessons[-x.p - 1][0])),
  },
  {
    name: "简答或问答",
    items: originals.filter((x) => !markedPages.has(lessons[-x.p - 1][0])),
  },
  {
    name: "填空",
    count: "5 个空",
    weight: 10,
    items: deck.filter((x) => x.t === 0),
  },
];
const questions = groups.flatMap((g) => g.items);
// 提纲的章节页与第二次课的例题页分别编号。
const topics = {
  7: "数据流图",
  18: "状态转换图",
  20: "数据字典",
  22: "数据流图",
  25: "数据守恒",
  27: "数据流图 → H 图",
  30: "判定表",
  32: "程序流程图与盒图",
  35: "分支覆盖",
  40: "等价类划分",
  42: "等价类与边界值",
  44: "等价类与边界值",
};
function chapterOf(item) {
  if (item.p < 0) {
    const page = lessons[-item.p - 1][0];
    if (!topics[page]) return null;
    return page < 27 ? 3 : page < 35 ? 4 : 5;
  }
  if (item.t !== 1 || item.p < 7 || item.p > 20) return null;
  return item.p < 10 ? 3 : item.p < 14 ? 4 : 5;
}
const priority = questions.filter(chapterOf);
const priorityTitle = (item) =>
  chapterOf(item) ? "第 " + chapterOf(item) + " 章 · 核心重点" : "";
function focus(x) {
  if (chapterOf(x)) return priorityTitle(x);
  if (x.p < 0) {
    const n = lessons[-x.p - 1][0];
    return (
      {
        37: "不考 · 基本路径",
        46: "低优先 · 不考复杂计算",
        48: "第 10 章 · UML 不要求",
        3: "模型选择",
        1: "模型选择",
        5: "模型选择",
      }[n] || ""
    );
  }

  if ([5, 6].includes(x.p)) return "重点 · 生命周期与模型";
  if ([7, 8, 10, 11, 12, 14, 15, 16, 17, 18, 19].includes(x.p))
    return "重点 · 第 " + (x.p < 10 ? 3 : x.p < 14 ? 4 : 5) + " 章";
  if (x.p === 2) return "第 1 章 · 只考填空";
  if (x.p === 30) return "第 11 章 · 只看优缺点";
  if (x.p === 23 || x.p === 22) return "第 6 章 · 基本概念";
  return "";
}
function ExamInfo({ jump, begin, active, remembered }) {
  const links = [
    ["数据流图 → H 图", 8],
    ["状态图", 4],
    ["分支覆盖", 11],
    ["等价类", 13],
    ["边界值", 14],
  ];
  return (
    <div className="examInfo" id="exam">
      <div className="examTop">
        <b>期末题型与分值</b>
        <small>第三次课提纲 · 第 1 页</small>
      </div>
      <div className="examWeights">
        {groups.map((g) => (
          <button key={g.name} onClick={() => jump(g.items[0])}>
            <span>
              {g.name} <small>{g.count || "未标题型"}</small>
            </span>
            {g.weight && <strong>{g.weight}%</strong>}
          </button>
        ))}
      </div>
      <div className="coreStart">
        <div>
          <b>第 3–5 章 · 简答与问答重点</b>
          <small>
            已记住 {remembered} / {priority.length} 题
          </small>
        </div>
        <button onClick={begin}>
          {active ? "回到全部题目" : "只练重点题"}
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="examFocus">
        <b>优先练习</b>
        {links.map(([label, i]) => (
          <button key={label} onClick={() => jump(originals[i])}>
            {label}
          </button>
        ))}
      </div>
      <div className="scopeLine">
        <b>学长回忆</b>
        　往年简答、填空考过课件原题，具体题号未提供。去年问答考过数据流图转 H
        图这一题型。
        <br />
        <b>老师划重点</b>　第 3–5 章优先。数据流图要会读，状态图、H
        图和测试用例要会做。填空位置可能变。
      </div>
    </div>
  );
}
const number = (i) => String(i + 1).padStart(2, "0");
// 旧版拆题与速记卡合并到同一课件题。仅按相同考点迁移收藏。
const aliases = new Map();
function link(prefix, numbers) {
  numbers.forEach((n, j) =>
    aliases.set(prefix + "-" + j, "original-" + (n - 1)),
  );
}
link("1", [1, 2, 3, 6, 8, 10, 11, 17, 18]);
link("2", [4, 5, 7, 9, 12, 14, 15, 16, 19, 13]);
link("4", [4, 4, 4, 7, 7, 5, 9, 11, 11, 18, 10, 8, 19, 13]);
function canonical(id) {
  return aliases.get(id) || id;
}
function load() {
  const state = JSON.parse(localStorage.seV1 || "{}");
  const cards = { ...state.cards };
  originals.forEach((x, i) => {
    if (!cards[x.id] && state[i])
      cards[x.id] = state[i].wrong ? "miss" : state[i].done ? "ok" : undefined;
  });
  const favorites = [...new Set((state.favorites || []).map(canonical))].filter(
    (id) => questions.some((x) => x.id === id),
  );
  return { ...state, cards, favorites, current: canonical(state.current) };
}
const coreHash =
  location.hash === "#priority" || location.hash.startsWith("#priority/");
function App() {
  const [state, set] = useState(load);
  const [index, select] = useState(() => {
    if (coreHash) {
      const direct = priority.find(
        (x) => location.hash === "#priority/" + x.id,
      );
      if (direct) return questions.indexOf(direct);
      return questions.indexOf(
        priority.find((x) => state.cards[x.id] !== "ok") || priority[0],
      );
    }
    const i = questions.findIndex(
      (x) => x.id === canonical(location.hash.slice(1)),
    );
    if (i >= 0) return i;

    if (location.hash === "#exam") return 0;
    if (["#draw", "#figures"].includes(location.hash))
      return questions.indexOf(originals[3]);
    return location.hash === "#recall"
      ? 0
      : Math.max(
          0,
          questions.findIndex((x) => x.id === state.current),
        );
  });
  const [shown, show] = useState(false);
  const card = questions[index],
    mark = state.cards[card.id],
    page = card.p < 0 ? lessons[-card.p - 1][0] : card.p;
  const total = (status) =>
    questions.filter((x) => state.cards[x.id] === status).length;
  function save(change) {
    const next = { ...state, ...change };
    localStorage.seV1 = JSON.stringify(next);
    set(next);
  }
  const [coreOnly, setCoreOnly] = useState(coreHash);
  const sequence = coreOnly ? priority : questions;
  const place = sequence.indexOf(card);
  const visibleGroups = groups
    .map((g) => ({ ...g, items: g.items.filter((x) => sequence.includes(x)) }))
    .filter((g) => g.items.length);
  const tally = (key) =>
    sequence.filter((x) => state.cards[x.id] === key).length;
  function switchMode() {
    if (coreOnly) {
      history.replaceState(null, "", "#" + card.id);
      setCoreOnly(false);
      return;
    }
    const next =
      priority.find((x) => state.cards[x.id] !== "ok") || priority[0];
    setCoreOnly(true);
    jump(next, true);
  }
  function jump(x, stayInCore = coreOnly) {
    if (!x) return;
    const scoped = stayInCore && !!chapterOf(x);
    setCoreOnly(scoped);
    history.replaceState(null, "", scoped ? "#priority/" + x.id : "#" + x.id);
    if (x === card) {
      document.querySelector(".practiceCard").scrollIntoView();
      return;
    }
    select(questions.indexOf(x));
    show(false);
    save({ current: x.id });

    document.querySelector(".practiceCard").scrollIntoView({ block: "start" });
  }
  function rate(status) {
    save({ cards: { ...state.cards, [card.id]: status }, current: card.id });
  }
  const favorites = sequence.filter((x) => state.favorites?.includes(x.id));
  const starred = favorites.includes(card);
  function toggleFavorite() {
    save({
      favorites: starred
        ? state.favorites.filter((id) => id !== card.id)
        : [...(state.favorites || []), card.id],
    });
  }

  const group = groups.find((g) => g.items.includes(card));
  function renderNumbers(items) {
    return (
      <div className="digits">
        {items.map((x) => {
          let i = questions.indexOf(x);
          return (
            <button
              key={x.id}
              title={[focus(x), x.q].filter(Boolean).join(" · ")}
              data-core={chapterOf(x) || undefined}
              data-priority={
                !!chapterOf(x) || focus(x).startsWith("重点")
                  ? "high"
                  : undefined
              }
              aria-current={index === i ? "true" : undefined}
              aria-label={
                priorityTitle(x) +
                " " +
                number(i) +
                " " +
                x.q +
                " " +
                ({ ok: "已记住", miss: "不会" }[state.cards[x.id]] || "未标记")
              }
              data-mark={state.cards[x.id]}
              onClick={() => jump(x)}
            >
              {number(i)}
              {state.favorites?.includes(x.id) && (
                <span className="starDot">★</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <>
      <header>
        <div className="bar">
          <div className="logo">
            <span>
              <BookOpen />
            </span>
            软工自习室
          </div>
          <strong>题库练习</strong>
          <small>
            已记住 {total("ok")} / {questions.length}
          </small>
        </div>
      </header>
      <ExamInfo
        jump={jump}
        begin={switchMode}
        active={coreOnly}
        remembered={priority.filter((x) => state.cards[x.id] === "ok").length}
      />
      <main className="bank">
        <div className="study recall">
          <section
            className="practiceCard"
            data-core={chapterOf(card) || undefined}
            key={card.id}
          >
            <div className="between cardTop">
              <b>
                {group.name} · 第 {number(index)} 题
              </b>
              <button
                className="starToggle"
                aria-pressed={starred}
                onClick={toggleFavorite}
              >
                <Star size={17} fill={starred ? "currentColor" : "none"} />
                {starred ? "取消收藏" : "收藏本题"}
              </button>
            </div>
            {chapterOf(card) ? (
              <div className="coreFlag">
                <strong>核心重点</strong>
                <b>
                  第 {chapterOf(card)} 章 ·{" "}
                  {
                    ["结构化分析", "结构化设计", "结构化实现"][
                      chapterOf(card) - 3
                    ]
                  }
                </b>
                {card.p < 0 && <span>{topics[page]}</span>}
                {coreOnly && (
                  <button className="exitCore" onClick={switchMode}>
                    退出专项
                  </button>
                )}
              </div>
            ) : focus(card) ? (
              <div className="levels">
                <span
                  className={
                    /不考|低优先|范围外/.test(focus(card))
                      ? "minor"
                      : "priority"
                  }
                >
                  {focus(card)}
                </span>
              </div>
            ) : null}
            <Quiz
              card={card}
              shown={shown}
              reveal={() => show(!shown)}
              page={page}
            />
            <div className="grade">
              <button
                data-mark="miss"
                aria-pressed={mark === "miss"}
                onClick={() => rate("miss")}
              >
                <X size={18} />
                不会
              </button>
              <button
                data-mark="ok"
                aria-pressed={mark === "ok"}
                onClick={() => rate("ok")}
              >
                <Check size={18} />
                记住了
              </button>
            </div>
            <div className="between turn">
              <button
                disabled={place === 0}
                onClick={() => jump(sequence[place - 1])}
              >
                <ChevronLeft />
                上一题
              </button>
              <small>
                {coreOnly ? "重点 " : ""}
                {place + 1} / {sequence.length}
              </small>
              <button
                disabled={place === sequence.length - 1}
                onClick={() => jump(sequence[place + 1])}
              >
                下一题
                <ChevronRight />
              </button>
            </div>
          </section>
        </div>
        <aside className="numbers">
          <div className="sheetHead">
            <h3>
              {coreOnly ? "重点答题卡" : "答题卡"} · {sequence.length} 题
            </h3>
            {coreOnly && (
              <button className="leaveCore" onClick={switchMode}>
                显示全部 {questions.length} 题
              </button>
            )}
          </div>
          <div className="keyGuide" aria-label="题号标记说明">
            <span>
              <i className="keyCore" />
              橙框 · 第 3–5 章核心题
            </span>
            <span>
              <i className="keyNow" />
              紫框 · 当前题
            </span>
            <span>
              <i className="keyDot" />
              橙点 · 复习重点
            </span>
            <span>
              <i className="keyStar">★</i>已收藏
            </span>
          </div>
          <div className="markKey">
            <span data-mark="ok">绿底 · 记住 {tally("ok")}</span>
            <span data-mark="miss">红底 · 不会 {tally("miss")}</span>
            <span>
              灰底 · 未标 {sequence.length - tally("ok") - tally("miss")}
            </span>
          </div>
          {visibleGroups.map((g) => (
            <div key={g.name}>
              <h4>
                {g.name}
                {!coreOnly && g.weight ? " · " + g.weight + "%" : ""}{" "}
                <small>练习 {g.items.length} 题</small>
              </h4>
              {renderNumbers(g.items)}
            </div>
          ))}
          <div className="starList">
            <h3>
              {coreOnly ? "重点收藏" : "收藏题号"} · {favorites.length} 题
            </h3>
            {favorites.length ? (
              renderNumbers(favorites)
            ) : (
              <small>点题目右上角的星标，收藏重难点。</small>
            )}
          </div>
        </aside>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
