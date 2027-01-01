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
  if (n === 27) x = x.split(/\s+(?=首先|先判断|先确定|先识别|先判定)/)[0];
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
      {n === 27 ? (
        <Figure page={28} name="图 3.17 · 课件已标出分界线" />
      ) : (
        pic && (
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
        )
      )}
      {n === 37 && <Figure page={37} />}
    </>
  );
}
