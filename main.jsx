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
import { deck, kinds, Quiz, supplements } from "./Recall";
import { Draw, drawings } from "./Draw";
import { lessons } from "./data";
import { Question, Solution, Figure } from "./Materials";
import "./style.css";
import "./bank.css";

const originals = lessons.map(([p, , q], i) => ({
  id: "original-" + i,
  p: -i - 1,
  q,
  t: 5,
}));
const questions = [...deck, ...originals, ...supplements];
const groups = [...kinds, "画图专项", "第二次课原题", "补充样题"].map(
  (name, i) => ({
    name,
    items: questions.filter((x) =>
      i === 5
        ? supplements.includes(x)
        : !supplements.includes(x) && x.t === [0, 1, 2, 4, 5][i],
    ),
  }),
);
const excluded = new Set(["2-9", "4-13", "original-12"]);
function ExamInfo() {
  return (
    <div className="examInfo">
      <b>2026 年 12 月期末 · 第三次线下课复习提纲</b>
      <div className="weights">
        {["填空 · 5 个空 · 10%", "简答 · 4 题 · 60%", "问答 · 1 题 · 30%"].map(
          (v) => (
            <span key={v}>{v}</span>
          ),
        )}
      </div>
      <details open={location.hash === "#exam"}>
        <summary>查看题型说明和提纲原页</summary>
        <p>
          前 65
          题按考试题型练习。题号用于日常复习，画图专项和课件原题有重复考点。提纲第
          11 页把判定表列为简答，第 9、13、21 页把状态图、H
          图和测试设计列为问答样题。其余课件例题按作答方式归类。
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
function load() {
  const state = JSON.parse(localStorage.seV1 || "{}");
  const cards = { ...state.cards };
  originals.forEach((x, i) => {
    if (!cards[x.id] && state[i])
      cards[x.id] = state[i].wrong ? "miss" : state[i].done ? "ok" : undefined;
  });
  return { ...state, cards };
}
function Original({ index, shown, reveal, jump }) {
  const [n, , title, topic, base, example, method, answer, tip] =
    lessons[index];
  return (
    <>
      <Question n={n} pic={{ 25: 221157, 27: 746672, 50: 782166 }[n]} />
      {drawings
        .filter((x) => x.p === -index - 1)
        .map((x) => (
          <button key={x.id} className="walkLink" onClick={() => jump(x)}>
            分步练习 · {x.q} →
          </button>
        ))}
      <details>
        <summary>零基础讲解 · {topic}</summary>
        <p>{base}</p>
        <div className="note">{example}</div>
        <p>{method}</p>
      </details>
      {shown ? (
        <>
          <Solution
            n={n}
            answer={answer}
            end={(lessons[index + 1]?.[0] || 52) - 1}
            ansPic={{ 7: 175759, 18: 193805, 32: 760381 }[n]}
          />
          <div className="note">{tip}</div>
        </>
      ) : (
        <button className="primary reveal" onClick={reveal}>
          揭晓参考答案
        </button>
      )}
    </>
  );
}
function App() {
  const [state, set] = useState(load);
  const [index, select] = useState(() => {
    const i = questions.findIndex((x) => "#" + x.id === location.hash);
    if (i >= 0) return i;
    if (location.hash === "#exam") return 0;
    if (["#draw", "#figures"].includes(location.hash))
      return deck.indexOf(drawings[0]);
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
          <strong>题库练习</strong>
          <small>
            已记住 {total("ok")} / {questions.length}
          </small>
        </div>
      </header>
      <main className="bank">
        <div className="study recall">
          <ExamInfo />
          <section key={card.id}>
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
            <div className="between">
              <label>
                {excluded.has(card.id)
                  ? "选做 · 提纲第 21 页不考基本路径测试"
                  : card.t === 4
                    ? "分步教学 · 据课件整理"
                    : card.t === 5
                      ? "原题练习"
                      : card.p < 0
                        ? "课件例题 · 按考法归类"
                        : "提纲样题"}
              </label>
              <small>
                第{card.p < 0 ? "二" : "三"}次线下课 P{page}
              </small>
            </div>
            <h2>
              {card.p < 0 && card.t < 3 ? "请按题干要求完整作答" : card.q}
            </h2>
            {card.t === 4 ? (
              <Draw
                card={card}
                page={page}
                shown={shown}
                reveal={() => show(true)}
              />
            ) : card.t === 5 ? (
              <Original
                index={-card.p - 1}
                jump={jump}
                shown={shown}
                reveal={() => show(true)}
              />
            ) : (
              <Quiz
                key={card.id}
                card={card}
                shown={shown}
                reveal={() => show(true)}
              />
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
