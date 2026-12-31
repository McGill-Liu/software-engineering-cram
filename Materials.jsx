import React, { useRef, useState } from "react";
import { ZoomIn, X } from "lucide-react";
import src from "./source.json";
const titles = {
  8: "顶层数据流图",
  9: "细化数据流图",
  10: "规范的数据流图",
  11: "反例 · 把步骤当作数据流",
  12: "反例 · 命名含糊",
  13: "反例 · 输入输出不合理",
  14: "画图注意事项",
  15: "E-R 图 · 存单与利息单",
  16: "改进的 E-R 图",
  17: "扩展账号与网点",
  19: "复印机状态转换图",
  23: "顶层数据流图",
  24: "细化数据流图",
  28: "图 3.17 · 工资支付数据流图",
  29: "工资支付 H 图",
  31: "旅游折扣判定表",
  33: "程序流程图",
  34: "原盒图 · 末步与题干有出入",
  37: "题目给定的盒图",
  39: "短路求值程序流图",
  49: "大学选课系统分类",
  51: "事件时间与关键路径",
};
export function Figure({ page, book = 0, file, name, children }) {
  const dialog = useRef(),
    [zoom, Z] = useState(1);
  const title =
    name ||
    "第 " +
      page +
      " 页 · " +
      (titles[page] && book === 0 ? titles[page] : "课件原页");
  const content = children || (
    <img
      loading="lazy"
      src={file || "./slides/" + book + "-" + page + ".webp"}
      alt={title}
    />
  );
  return (
    <figure className="sheet">
      <button
        className="enlarge"
        onClick={() => {
          Z(1);
          dialog.current.showModal();
        }}
      >
        <span>
          {title}
          <small>
            <ZoomIn size={16} />
            放大
          </small>
        </span>
        {content}
      </button>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="tools">
          <button onClick={() => Z(Math.max(1, zoom - 0.5))}>−</button>
          <button onClick={() => Z(1)}>{zoom * 100}%</button>
          <button onClick={() => Z(Math.min(6, zoom + 0.5))}>＋</button>
          <button onClick={() => dialog.current.close()}>
            <X />
            关闭
          </button>
        </div>
        <div className="pan">
          <div style={{ width: zoom * 100 + "%" }}>{content}</div>
        </div>
      </dialog>
    </figure>
  );
}
export function Table({ rows }) {
  return (
    <div className="tbl">
      <table>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r
                .split("|")
                .map((x, j) =>
                  i === 0 ? <th key={j}>{x}</th> : <td key={j}>{x}</td>,
                )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Question({ n, pic }) {
  let x = src[0][n - 1];
  x = x.replace(/^第\d+章[-－]应用题[-－]\d+\s*/, "");

  if (n === 37) x = x.split("\n")[0];
  if (n === 25)
    x = x
      .replace(/已知[：:]/, "\n")
      .replace(/；\s*/g, "\n")
      .replaceAll("数据组成", "");
  if (n === 46) x = x.replace(/\s*(\(1\)|\(2\)|已知|公式中)/g, "\n$1");
  if (n === 22) x = x.replace(/\s*功能([12])：/g, "\n$1. ");
  if (n === 42)
    x = x
      .replace(/ 每笔| 手续费| 转账成功/g, (s) => "\n" + s.trim())
      .replace("请用", "\n请用");
  if (n === 27) x = x.split(/\s*(?:首先|先判断|先判定|先确定|先识别)/)[0];
  if (n === 30)
    x = src[0][29].split(/\s+旅游时间/)[0].replace(/^第.*?表\s+/, "");
  x = x
    .replace(
      /\s*(请用|请说明|请根据|请指出|请分析|你打算|你选择|你会选)/g,
      "\n$1",
    )
    .replace(/(。|？)\s*\n/g, "$1\n")
    .trim();
  return (
    <>
      {[32, 35].includes(n) ? (
        <>
          <p>{x.split("\n")[0]}</p>
          <pre className="pseudo">
            {x
              .slice(x.indexOf("\n") + 1)
              .replaceAll(" THEN X", " THEN\n    X")
              .replaceAll(" ELSE ", "\nELSE\n    ")
              .replace(" THEN Y", " THEN\n    Y")}
          </pre>
        </>
      ) : (
        <p>{x}</p>
      )}
      {n === 30 && (
        <Table
          rows={[
            "时间|≤ 20 张|> 20 张",
            "7–9 月、12 月|5%|15%",
            "其他月份|20%|30%",
          ]}
        />
      )}
      {pic && (
        <Figure
          file={"./p" + pic + ".png"}
          name={
            n === 27
              ? "课件图 3.17 · 工资支付系统"
              : n === 50
                ? "原题 · PERT 网络"
                : "原题 · 库存管理数据流图"
          }
        />
      )}
      {n === 37 && <Figure page={37} />}
    </>
  );
}
export function Classes() {
  return (
    <>
      <Table
        rows={[
          "类|分类|进一步细分",
          "学生|本科生|本科国内生、本科留学生",
          "学生|硕士生|硕士国内生、硕士留学生",
          "学生|博士生|博士国内生、博士留学生",
          "教师|讲师、副教授、教授、博导、外聘教师|—",
          "课程|通识课、专业基础课、专业选修课|—",
        ]}
      />
      <p>还可根据需要增加院系、上课时段等类。</p>
      <p>以下类图根据第 49 页的分类补绘，空心三角指向父类。</p>
      <Figure name="UML 类图 · 根据课件分类绘制">
        <svg viewBox="0 0 500 470">
          {[
            ["学生", "本科生", "硕士生", "博士生"],
            ["教师", "讲师", "副教授", "教授"],
            ["课程", "通识课", "专业基础课", "专业选修课"],
          ].map(([t, ...kids], i) => (
            <g key={t} transform={"translate(0 " + (i * 155 + 5) + ")"}>
              <path
                stroke="#373149"
                strokeWidth="2"
                fill="none"
                d="M250 62V104 M86 104V82H414V104 M250 44L240 62H260Z"
              />
              {[t, ...kids].map((a, j) => (
                <g
                  key={a}
                  transform={
                    "translate(" +
                    (j ? 86 + (j - 1) * 164 : 250) +
                    " " +
                    (j ? 104 : 0) +
                    ")"
                  }
                >
                  <rect
                    x="-74"
                    width="148"
                    height="44"
                    fill={j ? "#fff" : "#ede8ff"}
                    stroke="#373149"
                    strokeWidth="2"
                  />
                  <text y="29" fontSize="19" textAnchor="middle">
                    {a}
                  </text>
                </g>
              ))}
            </g>
          ))}
        </svg>
      </Figure>
    </>
  );
}
const grids = {
  30: [
    "条件与动作|①|②|③|④",
    "7–9 月或 12 月|Y|Y|N|N",
    "订票量 > 20|Y|N|Y|N",
    "折扣 5%| |✓| | ",
    "折扣 15%|✓| | | ",
    "折扣 20%| | | |✓",
    "折扣 30%| | |✓| ",
  ],
  35: [
    "输入 A, B, C, D|判定一|判定二|输出 X, Y",
    "−1, −2, −3, 1|假|假|1, −2",
    "1, 2, 3, 1|真|真|3, 2",
  ],
  37: [
    "输入 A, B, C, D|输出 X, Y",
    "−1, 2, 5, 2|−3, 3",
    "1, 0, 5, 2|1, 3",
    "1, 2, 5, 2|3, 3",
    "−1, 2, −2, 1|−3, −3",
    "−1, 2, −2, 3|−3, 1",
  ],
  40: [
    "输入示例|预期输出",
    "(3,4) 或 (3,4,5,6)|个数错",
    "(0,3,3) 或 (−1,3,3)|数据错",
    "(1,3,6) 或 (1,2,3)|非三角形",
    "(3,3,5)、(3,5,3)、(5,3,3)|等腰",
    "(3,4,5)|非等腰",
    "(3,3,3)|至少两边相等时算等腰，若规格单列等边则另判",
  ],
  42: [
    "测试金额（元）|预期手续费",
    "99、50001、100.5、非数字|报错",
    "100、101、249|0 元",
    "250|1 元",
    "9999、10000、10001|20 元",
    "19999、20000、20001|20 元",
    "49999、50000|50 元",
  ],
  44: [
    "位置|查找值|结果",
    "首、次、中、倒二、尾|Ben、Dan、Fay、Kim、Tom|真",
    "首项以前、首项之后的空隙|Amy、Cal|假",
    "末项之前的空隙、末项以后|Sam、Zoe|假",
  ],
  50: [
    "事件|0|1|2|3|4|5|6|7|8",
    "最早 E|0|10|10|8|19|20|19|29|38",
    "最迟 L|0|12|10|15|19|22|24|29|38",
  ],
};
export function Solution({ n, answer, ansPic }) {
  const figures =
    {
      7: [8, 9, 16],
      22: [23, 24],
      27: [29],
      30: [31],
      32: [34],
      37: [39],
      50: [51],
    }[n] || [];
  const text =
    {
      30: "四列的折扣依次是 15%、5%、30%、20%。",
      37: "环形复杂度为 12 − 9 ＋ 2 ＝ 5。下面列出一组覆盖五条独立路径的测试数据。",
      40: "至少两边相等且能构成三角形时，判为等腰三角形。",
      42: "合法金额为 100 至 50000 的整数。下表列出各组输入的预期结果。",
      44: answer.split("\n")[0],
      46: "（1）开始时估计有 80 个错误。\n（2）甲已改正 20 个，还要改正 50 个。",
      50: answer.split("\n").at(-1),
      32: answer.replace(/盒图.*如下。/, ""),
    }[n] || answer;
  if (n === 48) return <Classes />;
  return (
    <>
      {n === 27 ? (
        <Table
          rows={[
            "工资支付控制|下属模块",
            "输入控制|取数据（收集数据、审核数据、更新人事数据）",
            "处理控制|计算正常工资、更新年度数据、计算超额课时费",
            "输出控制|印表格（更新分类账、分发工资明细表）",
          ]}
        />
      ) : (
        <p>{text}</p>
      )}
      {grids[n] && <Table rows={grids[n]} />}
      {ansPic && (
        <Figure
          file={"./p" + ansPic + ".png"}
          name={
            n === 7
              ? "第 10 页 · 规范数据流图原图"
              : n === 18
                ? "第 19 页 · 状态转换图"
                : "第 33 页 · 程序流程图"
          }
        />
      )}
      {figures
        .filter((p) => p !== 10)
        .map((p) => (
          <Figure page={p} key={p} />
        ))}
    </>
  );
}
