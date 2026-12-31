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
  if (n === 27) x = x.split(" 首先")[0];
  if (n === 30) x = "请用判定表表达下列旅游价格折扣逻辑。";
  if (n === 37) x = x.split("\n")[0];
  if (n === 25) x = x.replace("已知：", "\n已知").replace(/； /g, "。\n");
  if (n === 46) x = x.replace(/ (\(1\)|\(2\)|已知|公式中)/g, "\n$1");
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
      {n === 37 ? (
        <Figure page={37} />
      ) : (
        <details>
          <summary>查看原题版式 · 第 {n} 页</summary>
          <Figure page={n} />
          {n === 27 && <Figure page={28} />}
        </details>
      )}
    </>
  );
}
export function Classes() {
  return (
    <>
      <h3>课件分类 · 第 49 页</h3>
      <p>
        原页说明“逻辑上分类合理即可”。课件给出的是分类列表，没有画完整的 UML
        类图。
      </p>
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
      <Figure page={49} />
      <h3>补充示例 · 考场上怎么画</h3>
      <p>
        下面用空心三角指向父类。为避免把不同分类标准混在一起，教师仅按职称举例。
      </p>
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
export function Solution({ n, answer, end, ansPic }) {
  const figures =
    {
      7: [8, 9, 10, 15, 16, 17],
      22: [23, 24],
      27: [29],
      30: [31],
      32: [34],
      37: [39],
    }[n] || [];
  const text =
    {
      30: "Y 表示条件成立，N 表示不成立。每一列是一种组合，只能勾选一个折扣。",
      37: answer.split("\n")[0],
      40: "依次检查输入个数、正数、三角形成立条件和等腰条件。",
      42: answer.split("\n").at(-1),
      44: answer.split("\n")[0],
      50: answer.split("\n事件")[0],
    }[n] || answer;
  if (n === 48) return <Classes />;
  return (
    <>
      <h3>{n === 37 ? "补充解法 · 五条基路径" : "答题要点 · 整理版"}</h3>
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
      {n === 50 && (
        <p>
          <b>{answer.split("\n").at(-1)}</b>
        </p>
      )}
      {[37, 44].includes(n) && <p>{answer.split("\n").at(-1)}</p>}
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
      <details>
        <summary>
          {n === 7 ? "查看课件反例与注意事项" : "对照课件原页"} · 第 {n + 1}
          {end > n + 1 ? "–" + end : ""} 页
        </summary>
        {Array.from({ length: end - n }, (_, j) => n + 1 + j).map((p) => (
          <Figure page={p} key={p} />
        ))}
      </details>
    </>
  );
}
export function Gallery({ go }) {
  return (
    <div className="study">
      <button className="back" onClick={() => go()}>
        ← 学习路线
      </button>
      <h1>画图题速览</h1>
      <p>点开题目看原图，点图片放大。反例仅用于找错。</p>
      {[
        [3, "银行储蓄 · 数据流图与 E-R 图", [8, 9, 10, 15, 16, 17]],
        [4, "复印机 · 状态转换图", [19]],
        [6, "病人监护 · 数据流图", [23, 24]],
        [7, "库存管理 · 数据守恒找错", [25]],
        [8, "工资支付 · 变换流与 H 图", [28, 29]],
        [9, "旅游折扣 · 判定表", [30, 31]],
        [10, "伪代码 · 流程图与盒图", [32, 33, 34]],
        [12, "基本路径 · 盒图与程序流图", [37, 39]],
        [17, "大学选课 · 课件分类与补充类图", []],
        [18, "PERT · 关键路径与时间表", [50, 51]],
        [3, "银行储蓄 · 反例与注意事项", [11, 12, 13, 14]],
      ].map(([i, t, pp]) => (
        <details className="gallery" key={t}>
          <summary>{t}</summary>
          {i === 17 ? <Classes /> : pp.map((p) => <Figure key={p} page={p} />)}
          {i === 10 && <p>课件盒图写成了 h，按题干和流程图应为 n。</p>}
          <button className="primary" onClick={() => go(i, 2)}>
            查看详细解析
          </button>
        </details>
      ))}
    </div>
  );
}
