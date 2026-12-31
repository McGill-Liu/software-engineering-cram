import { guides } from "./guides";
import React, { useRef, useState } from "react";
import { Classes, Figure, Question } from "./Materials";
export const drawings = [
  [
    4,
    "银行储蓄 · 顶层数据流图",
    [8],
    "储户两侧画，存取单进，存单和利息清单出。",
  ],
  [
    4,
    "银行储蓄 · 细化数据流图",
    [9, 10],
    "上存下取，中间存记录。核密后计息、更新、打印。",
  ],
  [
    4,
    "银行储蓄 · E-R 图",
    [16, 17, 15],
    "储户与储蓄所多对多，金额和类型属于存取款联系。",
  ],
  [
    7,
    "病人监护 · 顶层数据流图",
    [23],
    "三进两出。指标、时钟、查询进，警告、报告出。",
  ],
  [
    7,
    "病人监护 · 细化数据流图",
    [24],
    "接收后分两路，分析报警、写日志。查询读日志出报告。",
  ],
  [
    5,
    "复印机 · 状态转换图",
    [19],
    "命令启动，完成、补纸、排障都回闲置。缺纸、卡纸要警告。",
  ],
  [
    9,
    "工资支付 · H 图",
    [29],
    "总控分输入、处理、输出。更新年度数据归处理控制。",
  ],
  [11, "伪代码 · 程序流程图", [33], "p 真进入 q，做完 f 回判 q。p 假做 g、n。"],
  [
    11,
    "伪代码 · 盒图",
    [34],
    "外层分支，真侧套循环，假侧顺序做 g、n。原图 h 按题干改为 n。",
  ],
  [
    18,
    "大学选课 · UML 类图",
    [],
    "学生分本硕博，教师按职称，课程按类型。三角指向父类。原页只有分类，类图为补充。",
  ],
  [
    10,
    "旅游折扣 · 判定表",
    [31],
    "按旺季、超过 20 张排列。YY、YN、NY、NN 对应 15%、5%、30%、20%。",
  ],
  [8, "库存管理 · 看图找错", [26], "只有高低状态，推不出超限量和采购量。"],
  [
    19,
    "PERT · 标时间和关键路径",
    [51],
    "正加取大，反减取小。0→2→4→7→8，工期 38。",
  ],
  [
    13,
    "拓展 · 程序流图（可跳过）",
    [39],
    "短路求值拆四个判断。12−9+2=5。第三次提纲排除基本路径测试。",
  ],
].map(([i, q, images, line], j) => ({
  id: "4-" + j,
  t: 4,
  p: -i,
  q,
  images,
  line,
}));
function Pad() {
  const ref = useRef(),
    drawing = useRef(false);
  function stroke(e, start) {
    const node = ref.current,
      r = node.getBoundingClientRect(),
      ctx = node.getContext("2d"),
      x = ((e.clientX - r.left) * node.width) / r.width,
      y = ((e.clientY - r.top) * node.height) / r.height;
    if (start) {
      node.setPointerCapture(e.pointerId);
      drawing.current = true;
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
    if (drawing.current) {
      ctx.strokeStyle = "#372a77";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  return (
    <details>
      <summary>打开手绘草稿纸 · 切题后清空</summary>
      <canvas
        ref={ref}
        width="1400"
        height="1050"
        style={{
          touchAction: "none",
          width: "100%",
          border: "1px solid #bab2de",
          cursor: "crosshair",
        }}
        onPointerDown={(e) => stroke(e, true)}
        onPointerMove={(e) => stroke(e, false)}
        onLostPointerCapture={() => (drawing.current = false)}
      />
      <button
        onClick={() => ref.current.getContext("2d").clearRect(0, 0, 1400, 1050)}
      >
        清空草稿
      </button>
    </details>
  );
}
export function Draw({ card, page, shown, reveal }) {
  const [cue, ...steps] = guides[drawings.indexOf(card)];
  const [words, why] = cue.split("|");
  const [count, setCount] = useState(1);

  return (
    <>
      <Question n={page} pic={{ 25: 221157, 27: 746672, 50: 782166 }[page]} />
      <details className="guide" open>
        <summary>跟着画 · {steps.length} 步</summary>
        <div className="clues">
          {words.split("、").map((word) => (
            <b key={word}>{word}</b>
          ))}
        </div>
        <p>{why}</p>
        <div className="memory">速记口诀　{card.line}</div>
        <ol>
          {steps.slice(0, count).map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
        {count < steps.length && (
          <div className="walk">
            <button onClick={() => setCount(count + 1)}>
              下一步 · {count + 1}/{steps.length}
            </button>
            <button onClick={() => setCount(steps.length)}>展开全部步骤</button>
          </div>
        )}
      </details>
      <Pad />
      {shown ? (
        <>
          {page === 48 ? (
            <Classes />
          ) : (
            card.images.map((p) => <Figure page={p} key={p} />)
          )}
        </>
      ) : (
        <button className="primary reveal" onClick={reveal}>
          揭晓参考答案
        </button>
      )}
    </>
  );
}
