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
import { deck, kinds, Quiz } from "./Recall";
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
const questions = [...deck, ...originals];
const groups = [...kinds, "第二次课原题（含问答）"].map((name, i) => ({
  name,
  items: questions.filter((x) => x.t === [0, 1, 5][i]),
}));
function ExamInfo() {
  return (
    <div className="examInfo">
      <details open={location.hash === "#exam"}>
        <summary>考试题型</summary>
        <b>2026 年 12 月期末 · 第三次线下课复习提纲</b>
        <div className="weights">
          填空 5 个空（10%）　简答 4 题（60%）　问答 1 题（30%）
        </div>
        <p>
          填空和简答样题来自第三次课提纲。问答题按提纲指向第二次课的复印机、H
          图和测试设计例题。第 21 页明确排除基本路径测试，第二次课第 37
          页仅供选做。
        </p>
        {[1, 9, 11, 13, 21].map((p) => (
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
    if (x === card) return;
    select(questions.indexOf(x));
    show(false);
    save({ current: x.id });
    history.replaceState(null, "", "#" + x.id);
    window.scrollTo(0, 0);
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
          <ExamInfo />
          <small>
            已记住 {total("ok")} / {questions.length}
          </small>
        </div>
      </header>
      <main className="bank">
        <div className="study recall">
          <section className="practiceCard" key={card.id}>
            <div className="between cardTop">
              <b>
                {kinds[card.t] || group.name} · 第 {number(index)} 题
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
                {g.name} <small>{g.items.length} 题</small>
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
