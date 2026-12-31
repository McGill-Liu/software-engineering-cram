import Recall, { deck } from "./Recall";
import { Gallery, Question, Solution, Figure } from "./Materials";
import Sprint from "./Sprint";
import Exam from "./Exam";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Check,
  Bookmark,
  NotebookPen,
  Layers,
  Route,
  FileText,
  ChartPie,
  Target,
  GitFork,
  Boxes,
  CodeXml,
  FlaskConical,
  Network,
  CalendarClock,
  Play,
  ArrowLeft,
  Search,
  GraduationCap,
  Lightbulb,
  ClipboardList,
} from "lucide-react";
import { groups, lessons as L } from "./data";
import src from "./source.json";
import "./style.css";
const nav = ["学习路线", "题库练习", "错题本", "复习提纲"],
  icons = [Layers, GitFork, CodeXml, FlaskConical, Boxes, Network],
  num = (i) => String(i + 1).padStart(2, "0");
function App() {
  const [state, set] = useState(() => JSON.parse(localStorage.seV1 || "{}")),
    [page, P] = useState(0),
    [id, I] = useState(
      location.hash === "#figures"
        ? -4
        : ["#draw", "#recall"].includes(location.hash)
          ? -3
          : -1,
    ),
    [step, S] = useState(0),
    [choice, C] = useState(null),
    [open, O] = useState([0]),
    [filter, F] = useState(-1),
    [q, Q] = useState(""),
    [ref, R] = useState(1);
  const save = (obj) => {
      let s = { ...state, ...obj };
      set(s);
      localStorage.seV1 = JSON.stringify(s);
    },
    change = (o) => save({ [id]: { ...state[id], ...o } });
  const done = L.filter((_, i) => state[i]?.done).length,
    percent = Math.round((done / 19) * 100),
    next = L.findIndex((_, i) => !state[i]?.done),
    start =
      state.last != null && !state[state.last]?.done
        ? state.last
        : Math.max(next, 0);
  const go = (i = -1, s = 0, p = page) => {
    history.replaceState(
      null,
      "",
      location.pathname +
        location.search +
        (i === -4
          ? "#figures"
          : i === -7
            ? "#draw"
            : i === -3
              ? "#recall"
              : ""),
    );
    if (id === -4 && i >= 0) sessionStorage.fromSprint = "gallery";
    else if (id === -5 && i >= 0) sessionStorage.fromSprint = "1";
    else delete sessionStorage.fromSprint;
    I(i);
    P(p);
    S(s);
    C(null);
    window.scrollTo(0, 0);
    if (i >= 0) save({ last: i });
    if (i < 0) {
      Q("");
      F(-1);
    }
  };
  const [
      n,
      g,
      title,
      topic,
      base,
      example,
      method,
      answer,
      tip,
      test,
      ...options
    ] = L[id] || [],
    cur = state[id] || {},
    missed = deck.filter((x) => state.cards?.[x.id] === "miss"),
    wrong = missed.length + L.filter((_, i) => state[i]?.wrong).length;
  function row(i) {
    let a = L[i],
      b = state[i] || {};
    return (
      <button className="row" key={i} onClick={() => go(i, page === 0 ? 0 : 1)}>
        <span className={"play " + (b.done ? "ok" : "")}>
          {b.done ? (
            <Check size={14} />
          ) : (
            <Play size={11} fill="currentColor" />
          )}
        </span>
        <span className="no">{num(i)}</span>
        <b>{a[2]}</b>
        <small>{a[3]}</small>
        {b.wrong && <Bookmark size={16} color="#e07d44" />}
        <ChevronRight size={17} />
      </button>
    );
  }
  let list = L.map((_, i) => i).filter(
    (i) =>
      (page !== 2 || state[i]?.wrong) &&
      (filter < 0 || filter === L[i][1]) &&
      (L[i].join("") + src[0][L[i][0] - 1])
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  let pic = { 25: 221157, 27: 746672, 50: 782166 }[n],
    ansPic = { 7: 175759, 18: 193805, 32: 760381 }[n];
  return (
    <>
      <header>
        <div className="bar">
          <button className="logo" onClick={() => go(-1, 0, 0)}>
            <span>
              <BookOpen size={24} strokeWidth={2.4} />
            </span>
            软工自习室
          </button>
          <nav>
            {nav.map((v, i) => (
              <button
                key={i}
                className={page === i ? "active" : ""}
                onClick={() => go(-1, 0, i)}
              >
                {v}
              </button>
            ))}
          </nav>
          <div className="user">
            <GraduationCap size={19} />
            期末备考
          </div>
        </div>
      </header>
      <main>
        {id === -4 ? (
          <Gallery go={go} />
        ) : id === -7 || id === -3 || id === -6 ? (
          <Recall go={go} state={state} save={save} review={id === -6} />
        ) : id === -5 ? (
          <Sprint go={go} />
        ) : id === -2 ? (
          <Exam back={() => go()} />
        ) : id >= 0 ? (
          <div className="study">
            <button
              className="back"
              onClick={() =>
                go(
                  sessionStorage.fromSprint === "gallery"
                    ? -4
                    : sessionStorage.fromSprint
                      ? -3
                      : -1,
                )
              }
            >
              <ArrowLeft size={17} />
              {sessionStorage.fromSprint === "gallery"
                ? "画图题速览"
                : sessionStorage.fromSprint
                  ? "考前速记"
                  : nav[page]}
            </button>
            <section>
              <div className="between">
                <label>
                  第 {num(id)} 题　·　{groups[g]}
                </label>
                <button onClick={() => change({ wrong: !cur.wrong })}>
                  <Bookmark
                    size={16}
                    fill={cur.wrong ? "currentColor" : "none"}
                  />
                  {cur.wrong ? "移出错题本" : "加入错题本"}
                </button>
              </div>
              <h1>{title}</h1>
              <div className="steps">
                {["知识讲解", "课件原题", "答案解析"].map((t, i) => (
                  <button
                    key={t}
                    className={step === i ? "active" : ""}
                    onClick={() => go(id, i)}
                  >
                    {i + 1}　{t}
                  </button>
                ))}
              </div>
              {step === 0 ? (
                <>
                  <h3>{topic}</h3>
                  <p>{base}</p>
                  <div className="note">
                    <b>
                      <Lightbulb size={18} />
                      举个例子
                    </b>
                    <p>{example}</p>
                  </div>
                  <h3>解题步骤</h3>
                  <p>{method}</p>
                  <button className="primary" onClick={() => go(id, 1)}>
                    试做原题 <ArrowRight />
                  </button>
                </>
              ) : step === 1 ? (
                <>
                  <h3>第二次线下课 · 第 {n} 页</h3>
                  <Question n={n} pic={pic} />
                  <textarea
                    placeholder="写下你的答案或画图思路，图形题建议同步在纸上作图。草稿自动保存在本机。"
                    value={cur.text || ""}
                    onChange={(e) => change({ text: e.target.value })}
                  />
                  <button className="primary" onClick={() => go(id, 2)}>
                    对照解析 <ArrowRight />
                  </button>
                </>
              ) : (
                <>
                  {cur.text && (
                    <details>
                      <summary>我的答案</summary>
                      <p>{cur.text}</p>
                    </details>
                  )}
                  <Solution
                    n={n}
                    answer={answer}
                    end={(L[id + 1]?.[0] || 52) - 1}
                    ansPic={ansPic}
                  />
                  {[7, 22, 32].includes(n) && (
                    <>
                      <h3>
                        补充示意 ·{" "}
                        {n === 7
                          ? "E-R 图部分属性"
                          : n === 22
                            ? "监护系统数据流图"
                            : "按题干修正的盒图"}
                      </h3>
                      <Diagram n={n} />
                    </>
                  )}
                  <div className="note">
                    <b>易错提醒</b>
                    <p>{tip}</p>
                  </div>
                  <h3>随堂自测 · {test}</h3>
                  {[0, 1, 2].map((j) => {
                    let k = (j + [2, 0, 1, 1, 2, 0, 2][id % 7]) % 3;
                    return (
                      <button
                        className={
                          "option " +
                          (choice !== null && k === 0
                            ? "right"
                            : choice === k
                              ? "bad"
                              : "")
                        }
                        key={j}
                        disabled={choice !== null}
                        onClick={() => {
                          C(k);
                          if (k !== 0) change({ wrong: true, done: false });
                        }}
                      >
                        {"ABC"[j]}.　{options[k]}
                      </button>
                    );
                  })}
                  {choice !== null && (
                    <p>
                      {choice === 0
                        ? "答对了！确认原题也能独立完成后，再标为掌握。"
                        : "已加入错题本。" + method}
                    </p>
                  )}
                  <div className="actions">
                    <button onClick={() => go(id, 0)}>回看讲解</button>
                    <button
                      onClick={() => {
                        change({ wrong: true, done: false });
                        I(-1);
                        window.scrollTo(0, 0);
                      }}
                    >
                      还需复习
                    </button>
                    {choice === 0 && (
                      <button
                        className="primary"
                        onClick={() => {
                          let to = L.findIndex(
                            (_, i) => i !== id && !state[i]?.done && i > id,
                          );
                          save({
                            [id]: { ...cur, done: true, wrong: false },
                            last: to >= 0 ? to : null,
                          });
                          I(-1);
                          O([L[Math.max(to, 0)][1]]);
                          window.scrollTo(0, 0);
                        }}
                      >
                        已掌握 <Check />
                      </button>
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        ) : page === 0 ? (
          <>
            <div className="hero">
              <div>
                <label>
                  <span />
                  考前冲刺 · 三类题型
                </label>
                <h1>
                  软件工程<span>考前速记</span>
                </h1>
                <p>
                  填空、简答、问答分类背。选答案，翻看要点，没记住的收进错题本。
                </p>
                <div className="quick">
                  <button className="primary" onClick={() => go(-3)}>
                    答案速记 <ArrowRight size={18} />
                  </button>
                  <button onClick={() => go(-2, 0, 1)}>模拟卷</button>
                </div>
              </div>
              <img src="./books.svg" alt="" />
            </div>
            <button className="galleryEntry" onClick={() => go(-7)}>
              <NotebookPen size={21} />
              画图题专项 <small>14 练 · 手绘与背图</small>
              <ChevronRight size={18} />
            </button>
            <button className="galleryEntry" onClick={() => go(-4)}>
              <GitFork size={21} />
              画图题速览 <small>原图 · 表格 · 补充类图</small>
              <ChevronRight size={18} />
            </button>
            <div className="grid">
              <div>
                <div className="between heading">
                  <h2>
                    <Route />
                    学习路线
                  </h2>
                  <button
                    onClick={() =>
                      O(open.length === 6 ? [] : [0, 1, 2, 3, 4, 5])
                    }
                  >
                    {open.length === 6 ? "全部收起" : "全部展开"}
                    <ChevronDown size={15} />
                  </button>
                </div>
                {groups.map((v, j) => {
                  let ids = L.map((_, i) => i).filter((i) => L[i][1] === j),
                    Icon = icons[j],
                    on = open.includes(j);
                  return (
                    <section key={j}>
                      <button
                        className="chapter"
                        aria-expanded={on}
                        onClick={() =>
                          O(on ? open.filter((x) => x !== j) : [...open, j])
                        }
                      >
                        <span className={"ico c" + j}>
                          <Icon size={22} />
                        </span>
                        <strong>
                          {num(j)}　{v}
                        </strong>
                        {[1, 2, 3].includes(j) && <em>重点</em>}
                        <small>
                          {ids.filter((i) => state[i]?.done).length} /{" "}
                          {ids.length} 题
                        </small>
                        <ChevronDown className={on ? "up" : ""} size={18} />
                      </button>
                      {on && ids.map(row)}
                    </section>
                  );
                })}
              </div>
              <aside>
                <section>
                  <h2>
                    <Target />
                    学习进度
                  </h2>
                  <div className="progress">
                    <div className="ring" style={{ "--pct": percent + "%" }}>
                      <b>{percent}%</b>
                    </div>
                    <div>
                      已掌握
                      <b>
                        {done} <small>/ 19 题</small>
                      </b>
                    </div>
                  </div>
                  <button className="wrong" onClick={() => go(-1, 0, 2)}>
                    <NotebookPen size={18} />
                    待复习错题 <strong>{wrong} 题</strong>
                    <ChevronRight size={16} />
                  </button>
                </section>
                <section>
                  <h2>
                    <ChartPie />
                    考试题型
                  </h2>
                  <div className="stripe" />
                  {["填空题　5 空", "简答题　4 题", "问答题　1 题"].map(
                    (x, j) => (
                      <div key={j} className="stat">
                        <i />
                        {x}
                        <b>{[10, 60, 30][j]}%</b>
                      </div>
                    ),
                  )}
                  <button className="link" onClick={() => go(-1, 0, 3)}>
                    查看复习提纲 <ArrowRight size={16} />
                  </button>
                </section>
              </aside>
            </div>
          </>
        ) : (
          <>
            <h2>
              <ClipboardList />
              {nav[page]}
            </h2>
            <p>
              {
                [
                  "",
                  "直接练习课件原题，作答后对照解析，再做随堂自测。",
                  "自测答错的题和手动加入的题都会保存在这里。",
                  "第三次线下课提纲针对 2026 年 12 月期末。第 3、4、5 章各自占比上限为 40%，建议优先复习。",
                ][page]
              }
            </p>
            {page === 2 && missed.length > 0 && (
              <section className="missed">
                <button className="primary" onClick={() => go(-6)}>
                  重背速记错题 · {missed.length} 题
                </button>
                {missed
                  .filter((x) => x.q.includes(q))
                  .map((x) => (
                    <button
                      key={x.id}
                      className="row"
                      onClick={() => {
                        save({ cursor: { ...state.cursor, 3: x.id } });
                        go(-6);
                      }}
                    >
                      {x.q}
                    </button>
                  ))}
              </section>
            )}
            {page === 1 && (
              <button className="primary" onClick={() => go(-2)}>
                期末模拟卷 <ArrowRight size={18} />
              </button>
            )}
            <div className="filters">
              {(page === 3
                ? ["第三次线下课 · 复习提纲", "复习提纲"]
                : ["全部", ...groups]
              ).map((x, i) => (
                <button
                  key={x}
                  className={
                    (page === 3 ? ref === i + 1 : filter === i - 1)
                      ? "selected"
                      : ""
                  }
                  onClick={() => (page === 3 ? R(i + 1) : F(i - 1))}
                >
                  {x}
                </button>
              ))}
            </div>
            <div className="search">
              <Search size={17} />
              <input
                placeholder="搜索知识点或题目"
                value={q}
                onChange={(e) => Q(e.target.value)}
              />
            </div>
            {page === 3 ? (
              <section>
                {src[ref].map((x, i) =>
                  x && x.toLowerCase().includes(q.toLowerCase()) ? (
                    <details key={ref + "-" + i}>
                      <summary>
                        第 {i + 1} 页　{x.split("\n")[0].slice(0, 29)}
                        {x.length > 29 ? "…" : ""}
                      </summary>
                      <Figure book={ref} page={i + 1} />
                      <p>{x}</p>
                    </details>
                  ) : null,
                )}
                {!src[ref].some((x) =>
                  x.toLowerCase().includes(q.toLowerCase()),
                ) && <p>没有匹配的内容</p>}
              </section>
            ) : (
              <section>
                {list.length ? (
                  list.map(row)
                ) : (
                  <p className="empty">
                    {page === 2 && !wrong
                      ? "暂无错题，去题库练习吧。"
                      : page === 2
                        ? "没有其他课件错题"
                        : "没有匹配的题目"}
                  </p>
                )}
              </section>
            )}
          </>
        )}
        <footer>软工自习室　·　进度与草稿仅保存在当前浏览器</footer>
      </main>
    </>
  );
}
function Diagram({ n }) {
  if (n === 7)
    return (
      <svg viewBox="0 0 640 215">
        <g fill="#f2edff" stroke="#433473" strokeWidth="2">
          <rect x="14" y="80" width="116" height="50" />
          <rect x="510" y="80" width="116" height="50" />
          <path d="M320 54L407 105L320 156L233 105Z M130 105H233 M407 105H510 M72 80V50 M568 80V50 M320 156V173" />
          <ellipse cx="72" cy="30" rx="61" ry="20" />
          <ellipse cx="568" cy="30" rx="61" ry="20" />
          <ellipse cx="320" cy="193" rx="62" ry="20" />
        </g>
        {[
          [72, 110, "储户"],
          [568, 110, "储蓄所"],
          [320, 110, "存取款"],
          [72, 35, "身份证号"],
          [568, 35, "名称"],
          [320, 198, "金额"],
          [174, 95, "M"],
          [463, 95, "N"],
        ].map(([x, y, t]) => (
          <text key={t} x={x} y={y} textAnchor="middle">
            {t}
          </text>
        ))}
      </svg>
    );
  if (n === 32)
    return (
      <div className="box">
        <div>判断 p</div>
        <article>
          <div>
            真
            <div>
              当 q 为真<div>f</div>
            </div>
          </div>
          <div>
            假<div>g</div>
            <div>n</div>
          </div>
        </article>
      </div>
    );
  if (n !== 22) return null;
  return (
    <svg viewBox="0 0 700 360">
      <defs>
        <marker
          id="arr"
          markerWidth="7"
          markerHeight="7"
          refX="7"
          refY="3"
          orient="auto"
        >
          <path d="M0 0L7 3L0 6Z" />
        </marker>
      </defs>
      {[
        [55, 60, "病人"],
        [55, 170, "时钟"],
        [55, 300, "护士"],
        [640, 60, "护士"],
        [640, 300, "护士"],
        [244, 90, "接收信号"],
        [455, 60, "分析信号"],
        [244, 200, "写日志"],
        [455, 300, "查询"],
        [455, 200, "患者日志"],
      ].map(([x, y, t], i) => (
        <g
          key={i}
          transform={"translate(" + x + "," + y + ")"}
          stroke="#30285a"
          fill="#f5f3ff"
        >
          {i < 5 ? (
            <rect x="-40" y="-22" width="80" height="44" />
          ) : i < 9 ? (
            <circle r="40" />
          ) : (
            <path d="M-55 -23H55M-55 23H55" />
          )}
          <text stroke="none" fill="#211f34" textAnchor="middle" y="5">
            {t}
          </text>
        </g>
      ))}
      {[
        ["M95 60L205 83", 145, 55, "指标"],
        ["M95 170L213 115", 135, 128, "时钟信号"],
        ["M284 85L415 64", 347, 62, "信号"],
        ["M244 130V160", 284, 148, "监控值"],
        ["M284 200H400", 343, 187, "日志条目"],
        ["M495 60H600", 545, 48, "警告"],
        ["M95 300H415", 230, 287, "查询指令"],
        ["M455 223V260", 502, 245, "病人记录"],
        ["M495 300H600", 545, 288, "病情报告"],
      ].map(([d, x, y, t]) => (
        <g key={t}>
          <path d={d} stroke="black" markerEnd="url(#arr)" />
          <text x={x} y={y} textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
    </svg>
  );
}
createRoot(document.getElementById("root")).render(<App />);
