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
import { Figure } from "./Materials";
import "./style.css";
import "./bank.css";

const originals = lessons.map(([p, , q], i) => ({
  id: "original-" + i,
  p: -i - 1,
  q,
  t: 5,
}));
// 提纲页码对应样题主题。第二次课中的其余练习保留原页标记。
const references = {
  0: 4,
  1: 4,
  2: 4,
  4: 9,
  8: 13,
  9: 11,
  11: 21,
  13: 21,
  14: 21,
  15: 21,
};
const examples = (pages) =>
  originals.filter((x, i) => pages.includes(references[i]));
const groups = [
  {
    name: "简答",
    count: "4 题",
    weight: 60,
    topic: "解释、比较与判定表",
    items: [...deck.filter((x) => x.t === 1), ...examples([4, 11])],
  },
  {
    name: "问答",
    count: "1 题",
    weight: 30,
    topic: "状态图、H 图与测试设计",
    items: examples([9, 13, 21]),
  },
  { name: "未注明题型", items: originals.filter((x, i) => !references[i]) },
  {
    name: "填空",
    count: "5 个空",
    weight: 10,
    topic: "课件关键词",
    items: deck.filter((x) => x.t === 0),
  },
];
const questions = groups.flatMap((g) => g.items);
const formats = groups.filter((g) => g.weight);
function ExamInfo({ jump }) {
  return (
    <div className="examInfo" id="exam">
      <div className="examTop">
        <b>期末题型与分值</b>
        <small>2026 年 12 月 · 复习提纲第 1 页</small>
      </div>
      <div className="examWeights">
        {formats.map(({ name, count, weight, topic, items }) => (
          <button key={name} onClick={() => jump(items[0])}>
            <span>
              {name} <small>{count}</small>
            </span>
            <strong>{weight}%</strong>
            <small>{topic}</small>
          </button>
        ))}
      </div>
      <div className="examFocus">
        <b>简答和问答共占 90%</b>
        <span>按提纲样题练习</span>
        {[
          ["判定表", 9],
          ["状态图", 4],
          ["H 图", 8],
          ["白盒测试", 11],
          ["黑盒测试", 14],
        ].map(([name, i]) => (
          <button key={i} onClick={() => jump(originals[i])}>
            {name}
          </button>
        ))}
      </div>
      <details open={location.hash === "#exam"}>
        <summary>查看老师的题型说明与样题原页</summary>
        <p>
          第三次课提纲第 4、11 页列出模型选择和构造判定表两类简答样题。第
          9、13、21 页列出状态图、H 图和白盒、黑盒测试设计等问答样题。
        </p>
        <p>
          题库把第二次课的同类例题归入相应题型。老师没有给每道原题指定题型。第
          21 页明确排除基本路径测试。
        </p>
        {[1, 4, 9, 11, 13, 21].map((p) => (
          <Figure
            key={p}
            page={p}
            book={1}
            name={"第三次线下课 · 第 " + p + " 页"}
          />
        ))}
      </details>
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
function App() {
  const [state, set] = useState(load);
  const [index, select] = useState(() => {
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
  function jump(x) {
    if (!x) return;
    if (x === card) {
      document.querySelector(".practiceCard").scrollIntoView();
      return;
    }
    select(questions.indexOf(x));
    show(false);
    save({ current: x.id });
    history.replaceState(null, "", "#" + x.id);
    document.querySelector(".practiceCard").scrollIntoView({ block: "start" });
  }
  function rate(status) {
    save({ cards: { ...state.cards, [card.id]: status }, current: card.id });
  }
  const favorites = questions.filter((x) => state.favorites?.includes(x.id));
  const starred = favorites.includes(card);
  function toggleFavorite() {
    save({
      favorites: starred
        ? state.favorites.filter((id) => id !== card.id)
        : [...(state.favorites || []), card.id],
    });
  }
  const basis = references[-card.p - 1];
  const group = groups.find((g) => g.items.includes(card));
  function renderNumbers(items) {
    return (
      <div className="digits">
        {items.map((x) => {
          let i = questions.indexOf(x);
          return (
            <button
              key={x.id}
              title={x.q}
              aria-current={index === i ? "true" : undefined}
              aria-label={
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
      <ExamInfo jump={jump} />
      <main className="bank">
        <div className="study recall">
          <section className="practiceCard" key={card.id}>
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
            <Quiz
              card={card}
              shown={shown}
              reveal={() => show(!shown)}
              page={page}
              optional={card.id === "original-12"}
            />
            {basis && (
              <details className="examBasis">
                <summary>
                  归类依据 · 第三次课提纲第 {basis} 页
                  {card.p === -1 || card.p === -3 || card.p === -16
                    ? "（按同类题归入）"
                    : ""}
                </summary>
                <Figure
                  page={basis}
                  book={1}
                  name={"第三次课提纲 · 第 " + basis + " 页"}
                />
              </details>
            )}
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
                disabled={!index}
                onClick={() => jump(questions[index - 1])}
              >
                <ChevronLeft />
                上一题
              </button>
              <small>
                {index + 1} / {questions.length}
              </small>
              <button
                disabled={index === questions.length - 1}
                onClick={() => jump(questions[index + 1])}
              >
                下一题
                <ChevronRight />
              </button>
            </div>
          </section>
        </div>
        <aside className="numbers">
          <h3>答题卡 · {questions.length} 题</h3>
          <div className="legend">
            <span>✓ 记住 {total("ok")}</span>
            <span>× 不会 {total("miss")}</span>
            <small>未标 {questions.length - total("ok") - total("miss")}</small>
          </div>
          {groups.map((g) => (
            <div key={g.name}>
              <h4>
                {g.name}
                {g.weight ? " · " + g.weight + "%" : ""}{" "}
                <small>练习 {g.items.length} 题</small>
              </h4>
              {renderNumbers(g.items)}
            </div>
          ))}
          <div className="starList">
            <h3>收藏题号 · {favorites.length} 题</h3>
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
