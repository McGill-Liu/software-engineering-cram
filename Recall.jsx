import { Draw, drawings } from "./Draw";
import React, { useState } from "react";
import { Figure } from "./Materials";
import { lessons } from "./data";
const raw = `2|结构化方法学和____是两种典型方法学。|面向对象方法学|瀑布模型|原型模型
3|错误越晚改，代价越____。|大|小|固定
3|进入下一阶段前要严格____。|评审|编码|部署
7|常见访谈技术有调查表和____。|情景分析|边界值分析|路径分析
7|结构化分析模型的核心是____。|数据字典|数据流图|状态图
7|数据、功能、行为模型分别用什么图？|E-R、数据流、状态|状态、数据流、E-R|数据流、E-R、状态
10|三种基本控制结构是____。|顺序、分支、循环|输入、处理、输出|顺序、递归、调用
10|好设计要高____、低____。|内聚、耦合|耦合、内聚|扇出、内聚
10|H 图画模块调用，____图画输入、处理、输出。|IPO|PERT|E-R
10|与程序流程图同属详细设计工具的是____。|判定表|甘特图|类图
14|辅助测试要写____模块和桩模块。|驱动|控制|数据
14|除路径、语句覆盖外，白盒还可用____覆盖。|条件|等价类|边界值
14|能保证单入口单出口的两种图是____。|盒图、PAD 图|流程图、类图|H 图、E-R 图
14|单元测试之后依次是____。|集成测试、确认测试|确认测试、集成测试|编码、集成测试
22|按提纲，面向对象最适合哪两种模型？|螺旋、喷泉|瀑布、增量|瀑布、原型
24|找类看____词，找操作看____词。|名、动|动、名|形容、名
24|确定类的服务前需建立____。|动态和功能模型|数据字典和 H 图|类图和甘特图
27|面向对象设计的四个子系统是____。|问题域、人机交互、任务管理、数据管理|需求、设计、编码、测试|输入、处理、输出、控制
28|面向对象单元测试应将操作作为____的一部分。|对象|文件|任务
29|人月是____的单位。|工作量|工期|软件规模
35|行政组长、____和程序员组成现代程序员组。|技术组长|业务员|测试员
36|风险的特点是____和损失。|不确定性|确定性|周期性
36|项目风险、____、商业风险是三类风险。|技术风险|进度风险|人员风险
#
-1|一次性开方程序，精度已定，选什么模型？|瀑布|螺旋|原型|基本瀑布。需求明确、算法成熟、用完即弃。
-2|成熟字处理软件升级，发布日期固定，优先选什么？|增量|原型|螺旋|增量。拆分功能并行开发，核心先交付。经验充分时也可选瀑布。
-3|客户交流需求靠多方试用才能确定，首选什么？|快速原型|基本瀑布|直接编码|做原型、收反馈、反复修改，直到需求明确。
-6|校内、本市、外地电话各几位？|4、9、12|4、8、11|4、9、11|校内非零开头共 4 位。校外先拨 0，外地再加 3 位区码，最后接非零开头的 8 位号码。
-8|库存图仅给正常、偏高、偏低，错在哪？|数据不守恒|父子图不平衡|缺少控制流|状态推不出超限量和采购量。补库存量、上下限、补货规则。
-10|按旺季、超过 20 张两个条件，YY、YN、NY、NN 分别打多少折扣？|15%、5%、30%、20%|5%、15%、20%、30%|30%、20%、15%、5%|7–9 月及 12 月按旺季。20 张算 N，每列只勾一个动作。
-11|p 真时 WHILE q 做 f，p 假时做 g、n。q 初始假且 p 真怎么办？|直接结束|先做 f|做 g、n|p 真先判断 q，真则做 f 并回判，假则退出。p 假依次做 g、n。
-17|甲找 20、乙找 24、重复 6。甲改 20 后 MTTF 从 10 提到 60，还要改几个？|50|70|60|总数 20×24÷6=80。剩 60 降至 10，还要改 50。
-18|选课系统中，本科生和学生之间是什么关系？|继承|聚合|依赖|空心三角指向学生。学生分本硕博，教师可按职称分，课程分通识、专业基础、专业选修。
5|生命周期从定义问题到退役，需求分析之后紧接什么？|概要设计|详细设计|单元测试|问题定义、可行性研究、需求分析、概要设计、详细设计、编码与单测、综合测试、使用、维护、退役。
6|哪种模型每轮都评估风险？|螺旋|瀑布|增量|瀑布分阶段评审，原型靠反馈明确需求，螺旋每轮分析风险。
8|父子图平衡检查什么？|边界输入输出|内部加工数|存储数量|父加工的输入输出与子图边界数据一致。守恒另查输出能否从输入和存储推出。
11|判定树和判定表谁更简洁？|判定表|判定树|一样|树直观但条件可能重复，表紧凑、便于检查组合。
11|扇入和扇出分别数什么？|谁调我、我调谁|我调谁、谁调我|层数、最大宽度|扇入数直接上级，扇出数直接下级。深度看层数，宽度看最宽层模块数。
11|到一个中心后按类型选一路，属于什么流？|事务流|变换流|控制流|事务中心按输入选择一条动作路径。变换流按输入、处理、输出组织。
12|变换流如何转成 H 图？|从两端向中心找边界|按时间画箭头|每个文件一个模块|划分输入、变换中心、输出。总控下设三类控制，再逐层细化。
15|白盒设计用例依据什么？|内部逻辑|用户界面|仅需求规格|白盒看内部逻辑，如语句、判定、条件覆盖。黑盒看输入输出，如等价类和边界值。
15|边界值法为什么有效？|错误常集中在边界|能穷举所有输入|只测正常数据|找上下限和规则切换点，取边界及其两侧相邻值。
16|限定输入范围通常划几类？|一有效两无效|两有效一无效|只一有效|范围和数量均按不足、合规、超出划分。布尔条件分满足与不满足。
17|限 1 到 5 的整数，哪组覆盖两侧及合法值？|0、3、6|1、3、5|0、6、7|小于 1、1 至 5、大于 5。允许非整数输入时再测 2.5。
18|自顶向下集成，缺下级用什么？|桩模块|驱动模块|编译器|自顶向下用桩替下级，自底向上用驱动模拟上级。增量集成便于定位错误。
19|可靠性关注时间段，可用性关注什么？|某时刻能否运行|代码行数|开发成本|可靠性看一段时间内无故障运行的概率，可用性看某时刻可正常使用的概率，受修复速度影响。
20|植入 10 个错，找到 5 个植入错和 8 个原错，估计原错总数？|16|8|4|发现比例近似相同。原错总数约 8×10÷5=16，尚未发现 8 个。
23|面向对象的复用主要靠什么？|类和继承|复制整套代码|全局变量|贴近人的思维，稳定、易复用，便于开发大型系统和维护。
25|事件跟踪图中时间往哪走？|从上到下|从右到左|从下到上|竖线表示对象，水平箭头由发送者指向接收者，事件从上往下排列。
25|对象模型五层的首尾是什么？|主题、服务|结构、属性|类、结构|主题层、类与对象层、结构层、属性层、服务层。
26|面向对象分析通常先找什么？|类与对象|数据库表|测试桩|找类与对象，识别结构和主题，定义属性，建动态和功能模型，再定服务。
30|功能点比代码行更适合早期估算的原因？|与语言无关|不需要需求|完全客观|功能点可早估、跨语言，但计数有主观性。代码行直观，却依赖语言，早期难估。
32|不拖延总工期的可推迟时间叫什么？|机动时间|总工期|最早时间|任务机动时间等于终点最迟时间减起点最早时间，再减任务工期。
34|看任务依赖和关键路径用什么？|PERT 图|甘特图|判定表|PERT 用箭头表示任务，突出依赖和关键路径。甘特用横条表示起止和时长，直观易读。
37|主动应对风险先做什么？|识别|估算|评价|识别、估算、评价、管理。策略包括缓解、监控、应急计划。
38|基线经什么程序确立？|正式复审|个人保存|首次编码|经正式复审的规格说明或中间产品，可作后续开发基础，修改须经过正式变更控制。
#
-4|银行储蓄系统里，储户与储蓄所是什么联系？|多对多|一对一|一对多|存款单→检查、存储→存单。取款单→核密、计息、更新→利息单。储户和储蓄所通过存取款联系。
-5|复印机缺纸补满或排障后回哪里？|闲置|复印|继续警告|闲置接命令进入复印。完成回闲置，缺纸或卡纸先警告，恢复都回闲置。
-7|病人监护顶层图有几路输入和输出？|三进两出|两进三出|三进三出|指标、时钟、查询进，警告、报告出。接收后写日志并分析报警，查询读日志出报告。
-9|工资支付 H 图中，更新年度数据归谁？|处理控制|输入控制|输出控制|总控分输入、处理、输出。输入取数，处理算工资并更新年度数据，输出印表。
-12|两个顺序 IF 做分支覆盖，本例最少几组？|2|4|5|每个判定一真一假。全假 (−1,−2,−3,1) 得 (1,−2)，全真 (1,2,3,1) 得 (3,2)。
-14|等腰三角形测试，2、2、4 属于哪类？|非三角形|等腰|普通三角形|先查三条正边，再查两短边和大于最长边，最后判相等。测缺项、非正、非三角形、等腰和非等腰。
-15|转账手续费测试的四个分界点？|100、10000、20000、50000|100、1000、20000、50000|0、100、20000、50000|每点取前、中、后。低档千分之二封顶 20，满两万千分之一，四舍五入。小数报错。
-16|折半查找九例中有几次命中？|5|4|2|首、次、中、倒二、尾命中。首前、首后间隙、尾前间隙、尾后落空。
-19|课件 PERT 图工期是多少？|38|36|33|正推加取大，倒推减取小。关键路径 0→2→4→7→8，工期 38。
-13|拓展 · 课件程序流图 12 边 9 点，环形复杂度？|5|3|4|12−9+2=5。第三次提纲明确排除基本路径测试，可跳过。`;
export const kinds = ["填空", "简答", "问答"];
export const deck = raw.split("\n#\n").flatMap((s, t) =>
  s.split("\n").map((r, j) => {
    let [p, q, a, b, c, line] = r.split("|");
    return { id: t + "-" + j, t, p: +p, q, a, b, c, line };
  }),
);
deck.push(...drawings);
const pics = {
  4: [8, 9, 16],
  5: [19],
  7: [23, 24],
  8: [25],
  9: [28, 29],
  10: [31],
  11: [33, 34],
  13: [39],
  18: [49],
  19: [50, 51],
};
export default function Recall({ go, state, save, review }) {
  const marks = state.cards || {},
    [type, T] = useState(
      review ? 3 : location.hash === "#draw" ? 4 : (state.kind ?? 1),
    ),
    [choice, C] = useState(null),
    [shown, S] = useState(false);
  const pool = deck.filter((x) =>
    type === 3 ? marks[x.id] === "miss" : x.t === type,
  );
  const pending = pool.filter((x) => type === 3 || !marks[x.id]);
  const [manual, select] = useState(null);
  const card =
    (type === 4 && pool.find((x) => x.id === manual)) ||
    pending.find((x) => x.id === state.cursor?.[type]) ||
    pending[0];
  const clear = () => {
    select(null);
    C(null);
    S(false);
  };
  const miss = deck.filter((x) => marks[x.id] === "miss").length;
  const options = card ? [card.a, card.b, card.c] : [];
  const offset =
    (deck.indexOf(card) * 7 + Math.floor(deck.indexOf(card) / 4)) % 3;
  const page = card?.p < 0 ? lessons[-card.p - 1][0] : card?.p;
  function rate(ok) {
    const next = pending[(pending.indexOf(card) + 1) % pending.length];
    save({
      cards: { ...marks, [card.id]: ok ? "ok" : "miss" },
      cursor: { ...state.cursor, [type]: next?.id },
    });
    clear();
    window.scrollTo(0, 0);
  }
  return (
    <div className="study recall">
      <div className="between">
        <button onClick={() => go()}>← 返回</button>
        <button onClick={() => go(-5)}>旧版口诀速览</button>
      </div>
      <h1>答案速记</h1>
      <div className="filters">
        {[...kinds, "错题"].map((k, i) => (
          <button
            key={k}
            className={type === i ? "selected" : ""}
            onClick={() => {
              history.replaceState(
                null,
                "",
                location.pathname + location.search + "#recall",
              );
              T(i);
              clear();
              if (i !== 3) save({ kind: i });
            }}
          >
            {k} {i === 3 ? miss : ["10%", "60%", "30%"][i]}
          </button>
        ))}
      </div>
      <button
        className={"galleryEntry " + (type === 4 ? "picked" : "")}
        onClick={() => {
          clear();
          T(4);
          history.replaceState(
            null,
            "",
            location.pathname + location.search + "#draw",
          );
        }}
      >
        画图题专项 · 14 练 <small>看题 → 画图 → 对照</small>
      </button>
      {type === 4 && (
        <select
          aria-label="选图练习"
          className="option"
          value={card?.id || ""}
          onChange={(e) => {
            clear();
            select(e.target.value);
          }}
        >
          <option value="" disabled>
            任选一题重画
          </option>
          {drawings.map((x) => (
            <option key={x.id} value={x.id}>
              {marks[x.id] === "ok"
                ? "✓ "
                : marks[x.id] === "miss"
                  ? "待复习 "
                  : ""}
              {x.q}
            </option>
          ))}
        </select>
      )}
      {card ? (
        <section key={card.id}>
          <div className="between">
            <label>
              {kinds[card.t] || "画图"} · {card.p < 0 ? "第二次" : "第三次"}
              线下课 P{page}
            </label>
            <small>
              剩 {pending.length} / {pool.length}
            </small>
          </div>
          <h3>{card.q}</h3>
          {card.t === 4 ? (
            <Draw
              card={card}
              page={page}
              shown={shown}
              reveal={() => S(true)}
              rate={rate}
            />
          ) : (
            <>
              {options.map((_, j) => {
                const k = (j + offset) % 3;
                return (
                  <button
                    key={j}
                    disabled={shown}
                    aria-pressed={choice === k}
                    className={
                      "option " +
                      (shown && k === 0
                        ? "right"
                        : choice === k
                          ? shown
                            ? "bad"
                            : "picked"
                          : "")
                    }
                    onClick={() => C(k)}
                  >
                    {"ABC"[j]}　{options[k]}
                  </button>
                );
              })}
              {shown ? (
                <>
                  <div className="note">
                    <label>
                      {choice === null
                        ? "答案"
                        : choice === 0
                          ? "答对了"
                          : "再记一次"}{" "}
                      · {"ABC"[(3 - offset) % 3]}
                    </label>
                    <p>
                      <b>{card.line || card.a}</b>
                    </p>
                  </div>
                  <div className="actions">
                    <button onClick={() => rate(false)}>
                      {type === 3 ? "还没记住 · 保留" : "没记住 · 加入错题本"}
                    </button>
                    <button className="primary" onClick={() => rate(true)}>
                      记住了 →
                    </button>
                  </div>
                  {pics[-card.p] && (
                    <details>
                      <summary>看课件原图</summary>
                      {pics[-card.p].map((p) => (
                        <Figure page={p} key={p} />
                      ))}
                    </details>
                  )}
                </>
              ) : (
                <button className="primary reveal" onClick={() => S(true)}>
                  揭晓答案
                </button>
              )}
            </>
          )}{" "}
        </section>
      ) : (
        <section>
          <h2>{type === 3 ? "速记错题已清空" : "本类已过完一轮"}</h2>
          <div className="actions">
            {miss > 0 && (
              <button onClick={() => T(3)}>复习错题（{miss}）</button>
            )}
            {type !== 3 && (
              <button
                onClick={() =>
                  save({
                    cards: Object.fromEntries(
                      Object.entries(marks).filter(
                        ([k, v]) => !k.startsWith(type + "-") || v === "miss",
                      ),
                    ),
                  })
                }
                disabled={!pool.some((x) => marks[x.id] === "ok")}
              >
                重背已记住的题
              </button>
            )}
          </div>
        </section>
      )}
      <small>选项为背诵辅助，按自评收录错题。题型按提纲和作答方式归类。</small>
    </div>
  );
}
