import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { BookOpen, ChevronLeft, ChevronRight, Check, X } from "lucide-react";
import { deck, kinds, Quiz } from "./Recall";
import { Draw, drawings } from "./Draw";
import { lessons } from "./data";
import { Question, Solution } from "./Materials";
import "./style.css";
import "./bank.css";

const originals = lessons.map(([p, , q], i) => ({
  id: "original-" + i,
  p: -i - 1,
  q,
  t: 5,
}));
const questions = [...deck, ...originals];
const groups = [...kinds, "画图专项", "课件原题"].map((name, i) => ({
  name,
  items: questions.filter((x) => x.t === [0, 1, 2, 4, 5][i]),
}));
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
    if (window.innerWidth <= 850)
      document.querySelector(".numbers").open = false;
  }
  function rate(status) {
    save({ cards: { ...state.cards, [card.id]: status }, current: card.id });
  }
  const group = groups.find((g) => g.items.includes(card));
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
          <section key={card.id}>
            <div className="between">
              <label>
                {group.name} · 第 {number(index)} 题
              </label>
              <small>
                第{card.p < 0 ? "二" : "三"}次线下课 P{page}
              </small>
            </div>
            <h2>{card.q}</h2>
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
              <Quiz card={card} shown={shown} reveal={() => show(true)} />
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
        <details className="numbers" open={window.innerWidth > 850}>
          <summary>全部题号 · {questions.length} 题</summary>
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
              <div className="digits">
                {g.items.map((x) => {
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
                        ({ ok: "已记住", miss: "不会" }[state.cards[x.id]] ||
                          "未标记")
                      }
                      data-mark={state.cards[x.id]}
                      onClick={() => jump(x)}
                    >
                      {number(i)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </details>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
