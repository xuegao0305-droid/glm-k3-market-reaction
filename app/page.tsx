"use client";

import { useMemo, useState } from "react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
  type Plugin,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import { siteData } from "./data";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
);

ChartJS.defaults.font.family =
  '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
ChartJS.defaults.color = "#667080";

const palette = {
  ink: "#172033",
  muted: "#7b8492",
  grid: "rgba(75, 87, 108, 0.13)",
  glm: "#2c6db2",
  kimi: "#d45546",
  zhipu: "#b94238",
  minimax: "#7355a5",
  qwen: "#7355a5",
  deepseek: "#238578",
  openai: "#157a6e",
  anthropic: "#a56545",
  gold: "#bd842b",
  light: "#a7adb6",
  pale: "#d5d8de",
};

type ChartEvent = {
  chartDate: string;
  eventDate: string;
  label: string;
  shortLabel: string;
  color: string;
  row: number;
};

function createEventMarkerPlugin(
  id: string,
  labels: string[],
  events: ChartEvent[],
): Plugin<"line"> {
  return {
    id,
    afterDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      const compact = chart.width < 760;
      ctx.save();

      events.forEach((event) => {
        const index = labels.indexOf(event.chartDate);
        if (index < 0) return;
        const x = scales.x.getPixelForValue(index);
        const text = `${event.eventDate.slice(5).replace("-", "/")} ${compact ? event.shortLabel : event.label}`;
        const nearRight = x > chartArea.right - 120;

        ctx.strokeStyle = event.color;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, chartArea.top);
        ctx.lineTo(x, chartArea.bottom);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = event.color;
        ctx.beginPath();
        ctx.arc(x, chartArea.top, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = compact
          ? '700 9px "PingFang SC", sans-serif'
          : '700 11px "PingFang SC", sans-serif';
        ctx.textAlign = nearRight ? "right" : "left";
        ctx.textBaseline = "middle";
        ctx.fillText(
          text,
          x + (nearRight ? -6 : 6),
          chartArea.top - 38 + event.row * 17,
        );
      });

      ctx.restore();
    },
  };
}

function SectionHead({
  eyebrow,
  title,
  note,
  source,
}: {
  eyebrow: string;
  title: string;
  note?: string;
  source?: string;
}) {
  return (
    <div className="section-head">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <div className="section-aside">
        {note ? <p className="section-note">{note}</p> : null}
        {source ? <p className="source-stamp">{source}</p> : null}
      </div>
    </div>
  );
}

const capabilityRows = [
  { label: "Claude Fable 5*", score: 60, color: palette.ink },
  { label: "GPT-5.6 Sol", score: 59, color: palette.openai },
  { label: "Kimi K3", score: 57, color: palette.kimi },
  { label: "Claude Opus 4.8", score: 56, color: palette.anthropic },
  { label: "GLM-5.2", score: 51, color: palette.glm },
  { label: "Qwen3.7 Max", score: 46, color: palette.qwen },
];

const capabilityData = {
  labels: capabilityRows.map((row) => row.label),
  datasets: [{
    data: capabilityRows.map((row) => row.score),
    backgroundColor: capabilityRows.map((row) => row.color),
    borderColor: capabilityRows.map((row) => row.color),
    borderWidth: 1,
    borderRadius: 7,
    barPercentage: 0.58,
  }],
};

const capabilityLabelPlugin: Plugin<"bar"> = {
  id: "capabilityLabels",
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    ctx.save();
    ctx.font = '800 14px "PingFang SC", sans-serif';
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    chart.getDatasetMeta(0).data.forEach((element, index) => {
      const point = element.tooltipPosition(false);
      ctx.fillStyle = capabilityRows[index].color;
      ctx.fillText(`${capabilityRows[index].score}分`, point.x + 10, point.y);
    });
    ctx.restore();
  },
};

const capabilityOptions: ChartOptions<"bar"> = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  layout: { padding: { right: 58 } },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (item) => `Artificial Analysis Intelligence Index  ${item.raw}分`,
      },
    },
  },
  scales: {
    x: {
      beginAtZero: true,
      min: 0,
      max: 65,
      grid: { color: palette.grid },
      ticks: { stepSize: 10 },
      title: { display: true, text: "Artificial Analysis Intelligence Index" },
    },
    y: {
      grid: { display: false },
      ticks: { color: palette.ink, font: { weight: 650 } },
    },
  },
};

const apiPriceFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});

function formatApiPrice(value: number | null) {
  return value === null ? "未单列" : `$${apiPriceFormatter.format(value)}`;
}

const selectedRouterRows = siteData.routerWeekly.filter((row) =>
  [
    "腾讯 HY3 免费版",
    "小米 MiMo V2.5",
    "DeepSeek V4 Flash",
    "GLM-5.2",
    "MiniMax M3",
    "Claude 4.7 Opus",
    "Kimi K3",
  ].includes(row.model),
);

function activeDays(availability: string) {
  const match = availability.match(/(\d+)天/);
  return match ? Number(match[1]) : 7;
}

const routerDailyRows = selectedRouterRows.map((row) => ({
  ...row,
  days: activeDays(row.availability),
  daily: Number((row.tokens_tn / activeDays(row.availability)).toFixed(3)),
}));

const routerColors = routerDailyRows.map((row) => {
  if (row.model === "GLM-5.2") return palette.glm;
  if (row.model === "Kimi K3") return palette.kimi;
  if (row.rank === 1) return palette.ink;
  return palette.light;
});

const routerData = {
  labels: routerDailyRows.map((row) => row.model),
  datasets: [{
    data: routerDailyRows.map((row) => row.daily),
    backgroundColor: routerColors,
    borderColor: routerColors,
    borderWidth: 1,
    borderRadius: 6,
    barPercentage: 0.62,
  }],
};

const routerLabelPlugin: Plugin<"bar"> = {
  id: "routerDailyLabels",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea } = chart;
    const leader = routerDailyRows[0].daily;
    const compact = chart.width < 760;
    ctx.save();
    ctx.font = compact
      ? '700 10px "PingFang SC", sans-serif'
      : '700 11px "PingFang SC", sans-serif';
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((element, index) => {
      const point = element.tooltipPosition(false);
      const row = routerDailyRows[index];
      const share = Math.round((row.daily / leader) * 100);
      const label = compact ? `${row.daily.toFixed(3)}T` : `${row.daily.toFixed(3)}T/日  第一名的${share}%`;
      const nearRight = point.x > chartArea.right - 150;
      ctx.textAlign = nearRight ? "right" : "left";
      ctx.fillStyle = nearRight && row.rank === 1 ? "#ffffff" : row.model === "GLM-5.2" || row.model === "Kimi K3" ? routerColors[index] : palette.ink;
      ctx.fillText(label, point.x + (nearRight ? -8 : 8), point.y);
    });
    ctx.restore();
  },
};

const routerOptions: ChartOptions<"bar"> = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  layout: { padding: { right: 126 } },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (item) => {
          const row = routerDailyRows[item.dataIndex];
          return `日均 ${row.daily.toFixed(3)}T tokens  近${row.days}日合计${row.tokens_tn.toFixed(3)}T`;
        },
        afterLabel: (item) => `OpenRouter第${routerDailyRows[item.dataIndex].rank}名`,
      },
    },
  },
  scales: {
    x: {
      beginAtZero: true,
      max: 1.9,
      grid: { color: palette.grid },
      ticks: { callback: (value) => `${value}T` },
      title: { display: true, text: "日均输入与输出tokens之和" },
    },
    y: {
      grid: { display: false },
      ticks: { color: palette.ink, font: { weight: 650 } },
    },
  },
};

const stockLabels = siteData.marketTrend
  .filter((row) => row.company === "智谱AI")
  .map((row) => row.date);

const stockTickIndexes = new Set([0, 4, 8, 12, 16, 20, stockLabels.length - 1]);

const stockEvents: ChartEvent[] = [
  { chartDate: "2026-06-15", eventDate: "2026-06-13", label: "GLM产品开放", shortLabel: "GLM开放", color: palette.glm, row: 0 },
  { chartDate: "2026-06-17", eventDate: "2026-06-17", label: "权重发布", shortLabel: "权重发布", color: palette.glm, row: 2 },
  { chartDate: "2026-07-08", eventDate: "2026-07-08", label: "解禁与配售", shortLabel: "解禁配售", color: palette.muted, row: 0 },
  { chartDate: "2026-07-16", eventDate: "2026-07-16", label: "K3发布", shortLabel: "K3发布", color: palette.kimi, row: 2 },
  { chartDate: "2026-07-20", eventDate: "2026-07-19", label: "Qwen3.8预览", shortLabel: "Qwen3.8", color: palette.qwen, row: 0 },
];

const stockEventPlugin = createEventMarkerPlugin("stockEvents", stockLabels, stockEvents);

function marketSeries(company: "智谱AI" | "MiniMax") {
  return siteData.marketTrend
    .filter((row) => row.company === company)
    .map((row) => row.indexed_close);
}

function bigTechSeries(security: "阿里巴巴" | "腾讯" | "百度") {
  const rows = siteData.bigTechFull.find((row) => row.security === security);
  if (!rows) return [];
  const base = rows.closes[0];
  return rows.closes.map((close) => Number(((close / base) * 100).toFixed(2)));
}

const stockData = {
  labels: stockLabels,
  datasets: [
    {
      label: "智谱AI",
      data: marketSeries("智谱AI"),
      borderColor: palette.zhipu,
      backgroundColor: palette.zhipu,
      borderWidth: 3.2,
      pointRadius: 2.4,
      pointHoverRadius: 6,
      tension: 0.18,
    },
    {
      label: "MiniMax",
      data: marketSeries("MiniMax"),
      borderColor: palette.minimax,
      backgroundColor: palette.minimax,
      borderWidth: 3.2,
      pointRadius: 2.4,
      pointHoverRadius: 6,
      tension: 0.18,
    },
    ...(["阿里巴巴", "腾讯", "百度"] as const).map((security) => ({
      label: security,
      data: bigTechSeries(security),
      borderColor: palette.light,
      backgroundColor: palette.light,
      borderDash: [7, 5],
      borderWidth: 1.7,
      pointRadius: 0,
      pointHoverRadius: 4,
      tension: 0.18,
    })),
  ],
};

const stockOptions: ChartOptions<"line"> = {
  responsive: true,
  maintainAspectRatio: false,
  layout: { padding: { top: 54 } },
  interaction: { mode: "index", intersect: false },
  plugins: {
    legend: {
      position: "top",
      align: "start",
      labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 18 },
    },
    tooltip: {
      callbacks: {
        title: (items) => items[0]?.label ?? "",
        label: (item) => `${item.dataset.label}  ${Number(item.raw).toFixed(1)}`,
        footer: () => "2026年6月12日=100",
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: {
        maxRotation: 0,
        autoSkip: false,
        callback: (value) => {
          const stockIndex = Number(value);
          return stockTickIndexes.has(stockIndex)
            ? stockLabels[stockIndex]?.slice(5).replace("-", "/") ?? ""
            : "";
        },
      },
    },
    y: {
      min: 40,
      max: 230,
      grid: { color: palette.grid },
      title: { display: true, text: "收盘价指数  6月12日=100" },
    },
  },
};

const usLabels = ["7月7日", "7月16日 K3发布"];

function usSeries(security: "纳斯达克综合" | "NVIDIA" | "存储股等权组合") {
  return siteData.usDayCompare
    .filter((row) => row.security === security)
    .map((row) => row.daily_return_pct);
}

const usData = {
  labels: usLabels,
  datasets: [
    { label: "纳斯达克", data: usSeries("纳斯达克综合"), backgroundColor: palette.muted, borderRadius: 5 },
    { label: "NVIDIA", data: usSeries("NVIDIA"), backgroundColor: palette.gold, borderRadius: 5 },
    { label: "存储股组合", data: usSeries("存储股等权组合"), backgroundColor: palette.zhipu, borderRadius: 5 },
  ],
};

const usOptions: ChartOptions<"bar"> = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: "index", intersect: false },
  plugins: {
    legend: { position: "top", align: "start", labels: { usePointStyle: true } },
    tooltip: { callbacks: { label: (item) => `${item.dataset.label}  ${Number(item.raw).toFixed(2)}%` } },
  },
  scales: {
    x: { grid: { display: false } },
    y: {
      min: -11,
      max: 2,
      grid: { color: palette.grid },
      ticks: { callback: (value) => `${value}%` },
    },
  },
};

const familyColors: Record<string, string> = {
  DeepSeek: palette.deepseek,
  MiniMax: palette.gold,
  Qwen: palette.qwen,
  Kimi: palette.kimi,
  GLM: palette.glm,
};

const parameterFamilies = ["DeepSeek", "MiniMax", "Qwen", "Kimi", "GLM"];
const parameterChartStart = Date.UTC(2024, 11, 1);
const oneDayMs = 24 * 60 * 60 * 1000;

type ParameterPoint = {
  x: number;
  y: number;
  model: string;
  date: string;
};

function dateToChartDay(date: string) {
  return (Date.parse(`${date}T00:00:00Z`) - parameterChartStart) / oneDayMs;
}

function chartDayToDate(value: number) {
  return new Date(parameterChartStart + value * oneDayMs).toISOString().slice(0, 10);
}

function formatParameters(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(1)}T` : `${value}B`;
}

function shortParameterName(model: string) {
  return model
    .replace("Qwen3-235B-A22B", "Qwen3")
    .replace("Qwen3.5-397B-A17B", "Qwen3.5")
    .replace("Qwen3.8-Max-Preview", "Qwen3.8");
}

const parameterPointLabelPlugin: Plugin<"line"> = {
  id: "parameterPointLabels",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea } = chart;
    const compact = chart.width < 760;
    ctx.save();
    chart.data.datasets.forEach((dataset, datasetIndex) => {
      const meta = chart.getDatasetMeta(datasetIndex);
      meta.data.forEach((element, index) => {
        const point = element.tooltipPosition(false);
        const raw = dataset.data[index] as unknown as ParameterPoint;
        if (!raw || !Number.isFinite(raw.y)) return;
        const placeLeft = point.x > chartArea.left + chartArea.width * 0.72;
        const placeBelow = point.y < chartArea.top + 30;
        const label = compact ? formatParameters(raw.y) : `${shortParameterName(raw.model)}  ${formatParameters(raw.y)}`;
        ctx.font = compact ? '600 10px "PingFang SC", sans-serif' : '600 11px "PingFang SC", sans-serif';
        ctx.fillStyle = String(dataset.borderColor ?? palette.ink);
        ctx.textAlign = placeLeft ? "right" : "left";
        ctx.textBaseline = placeBelow ? "top" : "bottom";
        ctx.fillText(label, point.x + (placeLeft ? -7 : 7), point.y + (placeBelow ? 8 : -8));
      });
    });
    ctx.restore();
  },
};

function ParameterChart() {
  const [view, setView] = useState<"total" | "active">("total");

  const chartData = useMemo(() => {
    const field = view === "total" ? "total_params_bn" : "active_params_bn";
    return {
      datasets: parameterFamilies.map((family) => {
        const rows = siteData.parameters
          .filter((row) => row.family === family && row.chart_role === "mainline")
          .sort((a, b) => a.date.localeCompare(b.date));
        return {
          label: family,
          data: rows.flatMap((row) => {
            const value = row[field];
            return typeof value === "number"
              ? [{ x: dateToChartDay(row.date), y: value, model: row.model, date: row.date }]
              : [];
          }),
          borderColor: familyColors[family],
          backgroundColor: familyColors[family],
          borderWidth: 2.6,
          pointRadius: 4.5,
          pointHoverRadius: 8,
          tension: 0,
        };
      }),
    };
  }, [view]);

  const options = useMemo<ChartOptions<"line">>(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "nearest", intersect: false },
    plugins: {
      legend: { position: "top", align: "start", labels: { usePointStyle: true, boxWidth: 8, padding: 16 } },
      tooltip: {
        callbacks: {
          title: (items) => {
            const raw = items[0]?.raw as ParameterPoint | undefined;
            return raw ? `${raw.model}  ${raw.date}` : "";
          },
          label: (item) => {
            const raw = item.raw as ParameterPoint;
            return `${view === "total" ? "总参数" : "激活参数"}  ${formatParameters(raw.y)}`;
          },
        },
      },
    },
    scales: {
      x: {
        type: "linear",
        min: dateToChartDay("2024-12-01"),
        max: dateToChartDay("2026-08-01"),
        grid: { display: false },
        ticks: {
          maxTicksLimit: 7,
          callback: (value) => chartDayToDate(Number(value)).slice(2, 7).replace("-", "/"),
        },
      },
      y: view === "total"
        ? {
            type: "linear",
            beginAtZero: true,
            min: 0,
            max: 3000,
            grid: { color: palette.grid },
            ticks: { stepSize: 500, callback: (value) => formatParameters(Number(value)) },
          }
        : {
            type: "linear",
            beginAtZero: true,
            min: 0,
            max: 55,
            grid: { color: palette.grid },
            ticks: { callback: (value) => `${value}B` },
          },
    },
  }), [view]);

  return (
    <div className="chart-card parameter-card">
      <div className="chart-toolbar" aria-label="参数图显示选项">
        <button className={view === "total" ? "active" : ""} onClick={() => setView("total")} type="button">总参数</button>
        <button className={view === "active" ? "active" : ""} onClick={() => setView("active")} type="button">激活参数</button>
      </div>
      <div className="parameter-chart-wrap">
        <Line data={chartData} options={options} plugins={[parameterPointLabelPlugin]} />
      </div>
      <p className="chart-caption">
        线性坐标由0开始，只连接同系列旗舰通用模型，Qwen3.6 35B-A3B属于轻量版本，未接入旗舰折线
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <nav className="top-nav" aria-label="页面导航">
        <a className="brand" href="#top">CHINA MODEL IMPACT TRACKER</a>
        <div className="nav-links">
          <a href="#capability">能力位置</a>
          <a href="#pricing">价格成本</a>
          <a href="#usage">全球调用</a>
          <a href="#ecosystem">生态扩散</a>
          <a href="#capital">资本反应</a>
          <a href="#routes">模型路线</a>
          <a href="#appendix">附录</a>
        </div>
      </nav>

      <header className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">GLM-5.2 × KIMI K3 / 首周即时影响</p>
          <h1>29天，中国模型与全球第一的差距由14分缩至3分</h1>
          <p className="hero-lede">
            GLM-5.2把国内模型最高分由Qwen3.7 Max的46分提至51分，Kimi K3随后达到57分，全球六家超过50分的模型实验室中，中国占两家
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#capability">查看四类证据</a>
            <span>数据快照 2026年7月22日</span>
          </div>
        </div>
        <div className="frontier-panel" aria-label="全球能力差距变化">
          <p>中国最高分与全球第一的差距</p>
          <div className="gap-row neutral">
            <span>6月初</span>
            <strong>14分</strong>
            <small>46 / 60</small>
          </div>
          <div className="gap-row glm">
            <span>GLM-5.2</span>
            <strong>9分</strong>
            <small>51 / 60</small>
          </div>
          <div className="gap-row kimi">
            <span>Kimi K3</span>
            <strong>3分</strong>
            <small>57 / 60</small>
          </div>
          <div className="panel-foot">同一评测口径  Artificial Analysis</div>
        </div>
      </header>

      <section className="proof-strip" aria-label="四类即时证据摘要">
        <article>
          <span>能力位置</span>
          <strong>全球第4</strong>
          <p>K3 57分，GLM 51分</p>
        </article>
        <article>
          <span>开发者调用</span>
          <strong>全球第4</strong>
          <p>GLM近7日OpenRouter排名</p>
        </article>
        <article>
          <span>生态扩散</span>
          <strong>54.5万</strong>
          <p>GLM官方主仓近30日下载</p>
        </article>
        <article>
          <span>资本反应</span>
          <strong>+32.8% / -28.5%</strong>
          <p>智谱两次发布后的下一交易日</p>
        </article>
      </section>

      <section className="page-section" id="capability">
        <SectionHead
          eyebrow="01 / CAPABILITY FRONTIER"
          title="K3进入全球前四，GLM仍是最高分开放权重模型"
          note="六款模型使用同一版独立评测，同一模型取最高公开推理档，分数可以直接比较"
          source="来源  Artificial Analysis Intelligence Index v4.1  2026年7月22日"
        />
        <div className="chart-card capability-card">
          <div className="capability-chart-wrap">
            <Bar data={capabilityData} options={capabilityOptions} plugins={[capabilityLabelPlugin]} />
          </div>
          <div className="pending-score">
            <span>Qwen3.8 Max Preview</span>
            <strong>待评分</strong>
            <small>截至2026年7月22日15:23，Artificial Analysis尚未公布同口径结果</small>
          </div>
          <p className="capability-method">* Claude Fable 5包含Opus 4.8回退，其余模型取最高公开推理档  分数采用Artificial Analysis Intelligence Index v4.1，只评估英文文本任务</p>
        </div>
      </section>

      <section className="page-section pricing-section" id="pricing">
        <SectionHead
          eyebrow="02 / PRICE AND DEPLOYMENT"
          title="K3输出价升至上一期的3.75倍，GLM和MiniMax保持原价，DeepSeek分成高低两档"
          note="每一行只比较同一厂商的相邻主线模型，统一使用美元/百万Token"
          source="来源  各厂商官方定价页、NVIDIA与OCP公开规格  2026年7月22日"
        />

        <div className="pricing-table" role="table" aria-label="中国前沿模型新旧两代API价格比较">
          <div className="pricing-table-head" role="row">
            <span role="columnheader">厂商</span>
            <span role="columnheader">上一期模型</span>
            <span role="columnheader">新模型</span>
            <span role="columnheader">价格变化</span>
          </div>
          {siteData.apiPricing.map((row) => (
            <article className={row.current_model === "Kimi K3" ? "pricing-row pricing-featured" : "pricing-row"} key={row.current_model} role="row">
              <div className="pricing-model" role="cell">
                <strong>{row.provider}</strong>
                {row.highlight ? <b>{row.highlight}</b> : null}
              </div>
              <div className="mobile-field price-period" role="cell">
                <small>上一期模型</small>
                <strong>{row.previous_model}</strong>
                <dl className="token-prices">
                  <div><dt>输入</dt><dd>{formatApiPrice(row.previous_input_usd_per_mtok)}</dd></div>
                  <div><dt>缓存</dt><dd>{formatApiPrice(row.previous_cache_usd_per_mtok)}</dd></div>
                  <div><dt>输出</dt><dd>{formatApiPrice(row.previous_output_usd_per_mtok)}</dd></div>
                </dl>
              </div>
              <div className="mobile-field price-period current-period" role="cell">
                <small>新模型</small>
                <strong>{row.current_model}</strong>
                {row.current_input_usd_per_mtok === null ? (
                  <div className="unpriced">按量价尚未公布</div>
                ) : (
                  <dl className="token-prices">
                    <div><dt>输入</dt><dd>{formatApiPrice(row.current_input_usd_per_mtok)}</dd></div>
                    <div><dt>缓存</dt><dd>{formatApiPrice(row.current_cache_usd_per_mtok)}</dd></div>
                    <div><dt>输出</dt><dd>{formatApiPrice(row.current_output_usd_per_mtok)}</dd></div>
                  </dl>
                )}
              </div>
              <div className="mobile-field price-change" role="cell">
                <small>价格变化</small>
                <strong>{row.change_headline}</strong>
                <span>{row.change_detail}</span>
              </div>
            </article>
          ))}
        </div>

        <aside className="deployment-proof" aria-label="Kimi K3单机部署边界">
          <div className="deployment-copy">
            <p className="eyebrow">SELF-HOSTING BOUNDARY</p>
            <h3>K3一台DGX B200装不下可用的MXFP4部署</h3>
            <p>按公开规格推算，权重与量化scale已经超过整机显存，尚未计入KV Cache、运行缓冲和非FP4张量</p>
          </div>
          <div className="memory-inequality">
            <div>
              <span>K3权重与scale</span>
              <strong>约1.49TB</strong>
            </div>
            <b aria-hidden="true">&gt;</b>
            <div>
              <span>DGX B200总显存</span>
              <strong>1.44TB</strong>
            </div>
          </div>
          <div className="deployment-verdict">
            <strong>官方建议64个以上加速器的超节点</strong>
            <span>公开规格推算，不是本地实测，完整权重计划于7月27日前发布</span>
          </div>
        </aside>

        <p className="pricing-method">Kimi以上一期通用旗舰K2.6为基准，未采用代码专项模型K2.7 Code  MiniMax使用不超过512K输入的标准价  DeepSeek V4使用7月22日现价  Qwen3.8预览版当前只有动态Credits订阅，尚无按量价</p>
      </section>

      <section className="page-section dark-section" id="usage">
        <SectionHead
          eyebrow="03 / DEVELOPER ADOPTION"
          title="GLM日均调用达到全球第一的35%，K3达到7%"
          note="所有模型使用同一个近7日窗口，日均值为输入与输出tokens合计除以7"
          source="来源  OpenRouter周排行  读取于2026年7月21日"
        />
        <div className="chart-card router-card">
          <div className="router-chart-wrap">
            <Bar data={routerData} options={routerOptions} plugins={[routerLabelPlugin]} />
          </div>
          <div className="usage-facts">
            <article className="glm-accent">
              <span>GLM-5.2</span>
              <strong>3.631T</strong>
              <p>完整7日合计，全球第4</p>
            </article>
            <article className="kimi-accent">
              <span>Kimi K3</span>
              <strong>0.741T</strong>
              <p>完整7日合计，全球第14</p>
            </article>
            <article>
              <span>全球第一</span>
              <strong>10.237T</strong>
              <p>腾讯HY3免费版，完整7日</p>
            </article>
          </div>
        </div>
      </section>

      <section className="page-section" id="ecosystem">
        <SectionHead
          eyebrow="04 / ECOSYSTEM DIFFUSION"
          title="GLM已进入开放部署生态，K3当前依靠API扩散"
          note="两款模型适用的扩散指标不同，页面分别展示开放权重下载和API真实调用"
          source="来源  Hugging Face、Artificial Analysis、OpenRouter  2026年7月22日快照"
        />
        <div className="ecosystem-grid">
          <article className="ecosystem-card glm-card">
            <div className="ecosystem-title">
              <div>
                <span>GLM-5.2</span>
                <h3>开放权重带动部署</h3>
              </div>
              <b>权重已发布</b>
            </div>
            <div className="metric-pair">
              <div><strong>54.5万</strong><span>官方主仓近30日下载</span></div>
              <div><strong>100</strong><span>关联Spaces</span></div>
            </div>
            <ul>
              <li><span>OpenRouter活跃供应商</span><strong>25家</strong></li>
              <li><span>开放权重日期</span><strong>6月17日</strong></li>
              <li><span>OpenRouter近7日</span><strong>全球第4</strong></li>
            </ul>
          </article>
          <article className="ecosystem-card kimi-card">
            <div className="ecosystem-title">
              <div>
                <span>Kimi K3</span>
                <h3>API先承接真实使用</h3>
              </div>
              <b>权重计划开放</b>
            </div>
            <div className="metric-pair">
              <div><strong>0.741T</strong><span>OpenRouter近7日tokens</span></div>
              <div><strong>1家</strong><span>OpenRouter供应商</span></div>
            </div>
            <ul>
              <li><span>API上线日期</span><strong>7月16日</strong></li>
              <li><span>当前供给状态</span><strong>容量受限</strong></li>
              <li><span>完整权重计划</span><strong>7月27日前</strong></li>
            </ul>
          </article>
        </div>
      </section>

      <section className="page-section" id="capital">
        <SectionHead
          eyebrow="05 / CAPITAL REPRICING"
          title="智谱在两次发布后的下一交易日分别涨32.8%和跌28.5%"
          note="7月21日智谱和MiniMax分别反弹36.9%和15.2%，仍未回到K3发布前的收盘价"
          source="来源  港股收盘价  截至2026年7月21日"
        />
        <div className="reaction-grid" aria-label="两次发布后的下一交易日涨跌">
          <article className="reaction-card glm-reaction">
            <div><span>GLM发布后</span><strong>6月15日</strong></div>
            <dl>
              <div><dt>智谱AI</dt><dd>+32.8%</dd></div>
              <div><dt>MiniMax</dt><dd>+7.0%</dd></div>
              <div><dt>恒生科技</dt><dd>+1.3%</dd></div>
            </dl>
          </article>
          <article className="reaction-card kimi-reaction">
            <div><span>K3发布后</span><strong>7月17日</strong></div>
            <dl>
              <div><dt>智谱AI</dt><dd>-28.5%</dd></div>
              <div><dt>MiniMax</dt><dd>-15.6%</dd></div>
              <div><dt>恒生科技</dt><dd>-4.4%</dd></div>
            </dl>
          </article>
        </div>
        <div className="chart-card stock-card">
          <div className="stock-chart-wrap">
            <Line data={stockData} options={stockOptions} plugins={[stockEventPlugin]} />
          </div>
          <p className="chart-caption">
            实线为纯模型公司，灰色虚线为阿里、腾讯和百度，周末事件映射至下一交易日，事件线只标时间位置
          </p>
        </div>
      </section>

      <section className="page-section route-section" id="routes">
        <SectionHead
          eyebrow="06 / MODEL ROUTES"
          title="五家公司用不同任务、成本和部署方式争夺模型价值"
          note="开放权重单独列为部署状态，路线只按主要任务和技术选择区分"
          source="来源  各公司模型卡与官方发布页  截至2026年7月22日"
        />
        <div className="route-table" role="table" aria-label="五家模型路线比较">
          <div className="route-table-head" role="row">
            <span role="columnheader">模型</span>
            <span role="columnheader">主要任务</span>
            <span role="columnheader">技术与成本选择</span>
            <span role="columnheader">部署状态</span>
          </div>
          {siteData.paths.map((item) => (
            <article key={item.model_family} role="row">
              <div className="route-model" role="cell">
                <strong>{item.model_family}</strong>
                <span>{item.representative}</span>
              </div>
              <div className="mobile-field" role="cell"><small>主要任务</small><h3>{item.focus}</h3></div>
              <div className="mobile-field" role="cell"><small>技术与成本选择</small><p>{item.public_evidence}</p></div>
              <div className="mobile-field route-status" role="cell"><small>部署状态</small><b>{item.deployment}</b></div>
            </article>
          ))}
        </div>
      </section>

      <section className="page-section appendix-section" id="appendix">
        <SectionHead
          eyebrow="APPENDIX / TECHNICAL BACKGROUND"
          title="参数规模用于解释路线，美股波动不计入核心影响证据"
          note="参数图保留真实量级差距，美股图保留发布前跌幅，用于说明归因边界"
        />
        <details className="appendix-block" open>
          <summary>
            <span>旗舰模型参数时间线</span>
            <small>K3与Qwen3.8总参数超过2T，图形不做压缩</small>
          </summary>
          <ParameterChart />
        </details>
        <details className="appendix-block">
          <summary>
            <span>美股与存储板块归因边界</span>
            <small>存储股在K3发布前已经出现更早回撤</small>
          </summary>
          <div className="chart-card us-card">
            <div className="us-chart-wrap"><Bar data={usData} options={usOptions} /></div>
            <div className="boundary-note">
              <strong>当前证据不足以把美股下跌计入K3影响</strong>
              <p>存储股7月7日已跌6.6%，7月16日再跌9.1%，行业自身调整贯穿两次回撤</p>
            </div>
          </div>
        </details>
      </section>

      <footer>
        <div>
          <strong>中国旗舰模型即时影响追踪</strong>
          <p>能力、调用与生态数据截至2026年7月22日，港股数据截至2026年7月21日，美股数据截至2026年7月20日</p>
        </div>
        <details>
          <summary>查看来源与口径</summary>
          <div className="source-links">
            <a href="https://artificialanalysis.ai/articles/four-frontier-launches-in-eight-days-six-labs-now-field-a-model-above-50-on-the-artificial-analysis-intelligence-index" target="_blank" rel="noreferrer">全球能力与成本比较</a>
            <a href="https://artificialanalysis.ai/leaderboards/models" target="_blank" rel="noreferrer">Artificial Analysis最新模型榜</a>
            <a href="https://artificialanalysis.ai/models/claude-fable-5" target="_blank" rel="noreferrer">Claude Fable 5独立评分</a>
            <a href="https://artificialanalysis.ai/models/gpt-5-6-sol" target="_blank" rel="noreferrer">GPT-5.6 Sol独立评分</a>
            <a href="https://artificialanalysis.ai/models/claude-opus-4-8" target="_blank" rel="noreferrer">Claude Opus 4.8独立评分</a>
            <a href="https://artificialanalysis.ai/models/qwen3-7-max" target="_blank" rel="noreferrer">Qwen3.7 Max最新评分</a>
            <a href="https://artificialanalysis.ai/methodology/intelligence-benchmarking" target="_blank" rel="noreferrer">Artificial Analysis评测方法</a>
            <a href="https://artificialanalysis.ai/articles/glm-5-2-is-the-new-leading-open-weights-model-on-the-artificial-analysis-intelligence-index/" target="_blank" rel="noreferrer">GLM-5.2独立评测</a>
            <a href="https://artificialanalysis.ai/models/comparisons/kimi-k3-vs-glm-5-2" target="_blank" rel="noreferrer">K3与GLM对比</a>
            <a href="https://artificialanalysis.ai/models/minimax-m3" target="_blank" rel="noreferrer">MiniMax M3独立评测</a>
            <a href="https://artificialanalysis.ai/models/deepseek-v4-pro" target="_blank" rel="noreferrer">DeepSeek V4 Pro独立评测</a>
            <a href="https://artificialanalysis.ai/models/deepseek-v4-flash" target="_blank" rel="noreferrer">DeepSeek V4 Flash独立评测</a>
            <a href="https://docs.z.ai/guides/overview/pricing" target="_blank" rel="noreferrer">GLM官方API定价</a>
            <a href="https://platform.kimi.ai/docs/pricing/chat-k3" target="_blank" rel="noreferrer">K3官方API定价</a>
            <a href="https://platform.kimi.ai/docs/pricing/chat-k26" target="_blank" rel="noreferrer">Kimi K2.6官方API定价</a>
            <a href="https://docs.qwencloud.com/token-plan/overview" target="_blank" rel="noreferrer">Qwen3.8 Token Plan</a>
            <a href="https://docs.qwencloud.com/developer-guides/getting-started/pricing" target="_blank" rel="noreferrer">Qwen3.7 Max官方API定价</a>
            <a href="https://docs.qwencloud.com/developer-guides/text-generation/context-cache" target="_blank" rel="noreferrer">Qwen缓存计费规则</a>
            <a href="https://api-docs.deepseek.com/quick_start/pricing" target="_blank" rel="noreferrer">DeepSeek官方API定价</a>
            <a href="https://api-docs.deepseek.com/news/news251201/" target="_blank" rel="noreferrer">DeepSeek V3.2官方发布记录</a>
            <a href="https://api-docs.deepseek.com/img/v3_2_price_en.jpeg" target="_blank" rel="noreferrer">DeepSeek V3.2官方价格</a>
            <a href="https://platform.minimax.io/docs/guides/pricing-paygo" target="_blank" rel="noreferrer">MiniMax官方API定价</a>
            <a href="https://docs.nvidia.com/dgx/dgxb200-user-guide/introduction-to-dgxb200.html" target="_blank" rel="noreferrer">DGX B200官方规格</a>
            <a href="https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf" target="_blank" rel="noreferrer">OCP MXFP4格式规范</a>
            <a href="https://huggingface.co/zai-org/GLM-5.2" target="_blank" rel="noreferrer">GLM-5.2模型页</a>
            <a href="https://openrouter.ai/rankings" target="_blank" rel="noreferrer">OpenRouter周调用排行</a>
            <a href="https://openrouter.ai/moonshotai/kimi-k3" target="_blank" rel="noreferrer">Kimi K3调用页</a>
            <a href="https://docs.bigmodel.cn/cn/update/new-releases" target="_blank" rel="noreferrer">GLM发布记录</a>
            <a href="https://z.ai/blog/glm-5.2" target="_blank" rel="noreferrer">GLM-5.2官方说明</a>
            <a href="https://www.kimi.com/fr-fr/blog/kimi-k3" target="_blank" rel="noreferrer">Kimi K3官方博客</a>
            <a href="https://www.kimi.com/resources/kimi-code-introduction" target="_blank" rel="noreferrer">Kimi Code官方说明</a>
            <a href="https://www.minimax.io/models/text/m3" target="_blank" rel="noreferrer">MiniMax M3官方说明</a>
            <a href="https://api-docs.deepseek.com/news/news260424/" target="_blank" rel="noreferrer">DeepSeek参数资料</a>
            <a href="https://docs.qwencloud.com/developer-guides/getting-started/text-generation-models" target="_blank" rel="noreferrer">Qwen3.8官方说明</a>
            <a href="https://stockanalysis.com/quote/hkg/9988/history/" target="_blank" rel="noreferrer">阿里港股行情</a>
            <a href="https://stockanalysis.com/quote/hkg/0700/history/" target="_blank" rel="noreferrer">腾讯港股行情</a>
            <a href="https://stockanalysis.com/quote/hkg/9888/history/" target="_blank" rel="noreferrer">百度港股行情</a>
            <a href="https://cn.investing.com/equities/knowledge-atlas-tech-joint-stock-historical-data" target="_blank" rel="noreferrer">智谱港股行情</a>
            <a href="https://cn.investing.com/equities/minimax-group-inc-historical-data" target="_blank" rel="noreferrer">MiniMax港股行情</a>
            <a href="https://cn.investing.com/indices/hang-seng-tech-historical-data" target="_blank" rel="noreferrer">恒生科技指数行情</a>
            <a href="https://stockanalysis.com/stocks/mu/history/" target="_blank" rel="noreferrer">Micron行情</a>
            <a href="https://stockanalysis.com/stocks/sndk/history/" target="_blank" rel="noreferrer">SanDisk行情</a>
            <a href="https://stockanalysis.com/stocks/wdc/history/" target="_blank" rel="noreferrer">Western Digital行情</a>
          </div>
          <p>股价图以2026年6月12日为100，周末发布映射至下一交易日，事件标记只用于定位时间</p>
          <p>OpenRouter日均值使用同一个近7日窗口，输入与输出tokens合计除以7</p>
        </details>
      </footer>
    </main>
  );
}
