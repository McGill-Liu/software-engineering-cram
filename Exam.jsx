import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
const questions = [
  ["与结构化方法学并列的另一种典型软件工程方法学是____。", "面向对象方法学"],
  ["结构化分析的三个模型围绕____这一核心建立。", "数据字典"],
  ["好的软件结构具有高内聚、低____的特点。", "耦合"],
  ["HIPO 中描述一个模块输入、处理、输出的是____图。", "IPO"],
  ["辅助单元测试时，经常需要编写____模块和桩模块。", "驱动"],
  [
    "描述软件生命周期的主要阶段。",
    "问题定义、可行性研究、需求分析｜概要设计、详细设计｜编码和单元测试、综合测试、使用、维护、退役。",
  ],
  [
    "一个客户服务平台需求不清，需要多方反复试验。应选择哪种模型？为什么？",
    "选快速原型模型｜联系场景指出多方需求尚未明确、一次确定规格困难｜制作原型、试用反馈、反复修正后确认需求。",
  ],
  [
    "什么是数据流图的父子图平衡？请举例。",
    "父图中被分解加工的输入和输出应与子图边界对应｜内部可以新增加工和存储，分拆或合并数据时内容要等价｜例如顶层收查询指令、返回报告，细化后仍收同一指令并输出报告。",
  ],
  [
    "区分白盒和黑盒测试，并各举两种方法。",
    "白盒依据程序内部逻辑，黑盒依据需求、输入和预期输出｜白盒可用语句覆盖、判定覆盖｜黑盒可用等价类划分、边界值分析。",
  ],
  [
    "温室系统定时采集传感器温度，记录日志，超限时向管理员报警。管理员还能按日期查询温度报告。请画出顶层及细化数据流图，标明加工、存储和数据流。",
    "顶层有传感器、时钟、管理员三个外部实体｜输入温度、时钟信号和查询日期，输出警告和报告｜接收加工把监测数据送往写日志加工及分析加工｜写入温度日志，阈值分析后给管理员警告｜查询加工读日志、按日期生成报告返回管理员｜符号规范、数据流用名词、加工用动宾短语、父子图平衡。",
  ],
];
export default function Exam({ back }) {
  const [s, set] = useState(() => JSON.parse(localStorage.examSE || "{}"));
  function save(x) {
    let a = { ...s, ...x };
    set(a);
    localStorage.examSE = JSON.stringify(a);
  }
  const pts = (i) => (i < 5 ? 2 : i === 9 ? 30 : 15);
  let score = questions.reduce((a, _, i) => a + (s["p" + i] || 0), 0);
  return (
    <div className="study">
      <button className="back" onClick={back}>
        <ArrowLeft size={16} />
        题库练习
      </button>
      <h1>期末模拟卷</h1>
      <p>
        依据第三次线下课提纲编排，满分 100
        分。各大题内按题数均分，细分评分点为练习建议。答案自动保存在本机。
      </p>
      {questions.map(([x, y], i) => (
        <section key={i}>
          <label>
            {i < 5 ? "填空" : i === 9 ? "问答" : "简答"} · {pts(i)} 分
          </label>
          <h3>
            {i + 1}. {x}
          </h3>
          {i < 5 ? (
            <input
              className="option"
              disabled={s.sent}
              value={s[i] || ""}
              onChange={(e) => save({ [i]: e.target.value })}
            />
          ) : (
            <textarea
              disabled={s.sent}
              value={s[i] || ""}
              onChange={(e) => save({ [i]: e.target.value })}
              placeholder={
                i === 9 ? "请在纸上画图，可在此补充文字。" : "写下你的答案"
              }
            />
          )}
          {s.sent && (
            <div className="note">
              参考答案 · 本题 {s["p" + i] || 0} 分
              {y.split("｜").map((a, j) => (
                <p key={j}>
                  {a}（{i < 5 ? 2 : 5} 分）
                </p>
              ))}
              <div className="filters">
                {Array.from(
                  { length: y.split("｜").length + 1 },
                  (_, j) => j * (i < 5 ? 2 : 5),
                ).map((v) => (
                  <button
                    className={(s["p" + i] || 0) === v ? "selected" : ""}
                    key={v}
                    onClick={() => save({ ["p" + i]: v })}
                  >
                    {v} 分
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      ))}
      {s.sent ? (
        <>
          <h2>总分 {score} / 100</h2>
          <p>
            填空自动判分，可手动调整同义答案。简答和问答请按要点自评，未评计零分。
          </p>
          <button
            className="primary"
            onClick={() => {
              if (confirm("清空本卷答案与分数，重新练习？")) {
                localStorage.removeItem("examSE");
                set({});
                window.scrollTo(0, 0);
              }
            }}
          >
            重新考试
          </button>
        </>
      ) : (
        <button
          className="primary"
          onClick={() => {
            let r = { sent: true };
            questions
              .slice(0, 5)
              .forEach(
                ([, a], i) =>
                  (r["p" + i] =
                    (s[i] || "").trim().toUpperCase() === a ? 2 : 0),
              );
            save(r);
            window.scrollTo(0, 0);
          }}
        >
          交卷并对照评分
        </button>
      )}
    </div>
  );
}
