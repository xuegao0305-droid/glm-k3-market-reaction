"use client";

import { useMemo, useState } from "react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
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
  Filler,
  Tooltip,
  Legend,
);

ChartJS.defaults.font.family =
  '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
ChartJS.defaults.color = "#5f6470";

const palette = {
  ink: "#1d2433",
  grid: "rgba(85, 95, 114, 0.13)",
  zhipu: "#b9483f",
  minimax: "#7458a6",
  index: "#727b8b",
  glm: "#2f6fba",
  kimi: "#d45b4c",
  deepseek: "#288b7e",
  qwen: "#7458a6",
  gold: "#c7892d",
  storage: "#9a3e34",
  alibaba: "#d45b4c",
  tencent: "#2f6fba",
  baidu: "#7458a6",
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

const stockLabels = siteData.marketTrend
  .filter((row) => row.company === "智谱AI")
  .map((row) => row.date);

const stockEvents: ChartEvent[] = [
  { chartDate: "2026-06-15", eventDate: "2026-06-13", label: "GLM产品开放", shortLabel: "GLM开放", color: palette.glm, row: 0 },
  { chartDate: "2026-06-17", eventDate: "2026-06-17", label: "权重开源", shortLabel: "权重开源", color: palette.glm, row: 2 },
  { chartDate: "2026-07-08", eventDate: "2026-07-08", label: "解禁与配售", shortLabel: "解禁配售", color: palette.index, row: 0 },
  { chartDate: "2026-07-16", eventDate: "2026-07-16", label: "K3发布", shortLabel: "K3发布", color: palette.kimi, row: 2 },
  { chartDate: "2026-07-20", eventDate: "2026-07-19", label: "Qwen3.8预览", shortLabel: "Qwen3.8", color: palette.qwen, row: 0 },
];

const stockEventPlugin = createEventMarkerPlugin("stockEvents", stockLabels, stockEvents);

function marketSeries(company: "智谱AI" | "MiniMax" | "恒生科技") {
  return siteData.marketTrend
    .filter((row) => row.company === company)
    .map((row) => row.indexed_close);
}

const stockData = {
  labels: stockLabels,
  datasets: [
    {
      label: "智谱AI",
      data: marketSeries("智谱AI"),
      borderColor: palette.zhipu,
      backgroundColor: palette.zhipu,
      borderWidth: 3,
      pointRadius: 2.5,
      pointHoverRadius: 6,
      tension: 0.18,
    },
    {
      label: "MiniMax",
      data: marketSeries("MiniMax"),
      borderColor: palette.minimax,
      backgroundColor: palette.minimax,
      borderWidth: 3,
      pointRadius: 2.5,
      pointHoverRadius: 6,
      tension: 0.18,
    },
    {
      label: "恒生科技",
      data: marketSeries("恒生科技"),
      borderColor: palette.index,
      backgroundColor: palette.index,
      borderDash: [6, 5],
      borderWidth: 2,
      pointRadius: 1.5,
      pointHoverRadius: 5,
      tension: 0.18,
    },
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
      displayColors: true,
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
        autoSkip: true,
        maxTicksLimit: 7,
        callback: (_, index) => stockLabels[index]?.slice(5).replace("-", "/") ?? "",
      },
    },
    y: {
      min: 45,
      max: 250,
      grid: { color: palette.grid },
      title: { display: true, text: "收盘价指数" },
    },
  },
};

const eventWindowEvents: ChartEvent[] = [
  { chartDate: "2026-07-16", eventDate: "2026-07-16", label: "K3发布", shortLabel: "K3发布", color: palette.kimi, row: 0 },
  { chartDate: "2026-07-20", eventDate: "2026-07-19", label: "Qwen3.8预览", shortLabel: "Qwen3.8", color: palette.qwen, row: 2 },
];

const bigTechLabels = siteData.bigTechTrend
  .filter((row) => row.security === "阿里巴巴")
  .map((row) => row.date);

function bigTechSeries(security: "阿里巴巴" | "腾讯" | "百度") {
  return siteData.bigTechTrend
    .filter((row) => row.security === security)
    .map((row) => row.indexed_close);
}

const bigTechEventPlugin = createEventMarkerPlugin(
  "bigTechEvents",
  bigTechLabels,
  eventWindowEvents,
);

const bigTechData = {
  labels: bigTechLabels,
  datasets: [
    {
      label: "阿里巴巴",
      data: bigTechSeries("阿里巴巴"),
      borderColor: palette.alibaba,
      backgroundColor: palette.alibaba,
      borderWidth: 3,
      pointRadius: 2.5,
      pointHoverRadius: 6,
      tension: 0.18,
    },
    {
      label: "腾讯",
      data: bigTechSeries("腾讯"),
      borderColor: palette.tencent,
      backgroundColor: palette.tencent,
      borderWidth: 3,
      pointRadius: 2.5,
      pointHoverRadius: 6,
      tension: 0.18,
    },
    {
      label: "百度",
      data: bigTechSeries("百度"),
      borderColor: palette.baidu,
      backgroundColor: palette.baidu,
      borderWidth: 3,
      pointRadius: 2.5,
      pointHoverRadius: 6,
      tension: 0.18,
    },
  ],
};

const bigTechOptions: ChartOptions<"line"> = {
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
        footer: () => "2026年7月6日=100",
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: {
        maxRotation: 0,
        autoSkip: true,
        maxTicksLimit: 6,
        callback: (_, index) => bigTechLabels[index]?.slice(5).replace("-", "/") ?? "",
      },
    },
    y: {
      min: 92,
      max: 125,
      grid: { color: palette.grid },
      ticks: { stepSize: 5 },
      title: { display: true, text: "收盘价指数" },
    },
  },
};

const usLabels = siteData.usTrend
  .filter((row) => row.security === "纳斯达克综合")
  .map((row) => row.date);

function usSeries(security: "纳斯达克综合" | "NVIDIA" | "存储股等权组合") {
  return siteData.usTrend
    .filter((row) => row.security === security)
    .map((row) => row.indexed_close);
}

const usEventPlugin = createEventMarkerPlugin("usEvents", usLabels, eventWindowEvents);

const usData = {
  labels: usLabels,
  datasets: [
    {
      label: "纳斯达克综合",
      data: usSeries("纳斯达克综合"),
      borderColor: palette.index,
      backgroundColor: palette.index,
      borderDash: [6, 5],
      borderWidth: 2,
      pointRadius: 2,
      pointHoverRadius: 6,
      tension: 0.18,
    },
    {
      label: "NVIDIA",
      data: usSeries("NVIDIA"),
      borderColor: palette.gold,
      backgroundColor: palette.gold,
      borderWidth: 3,
      pointRadius: 2.5,
      pointHoverRadius: 6,
      tension: 0.18,
    },
    {
      label: "存储股等权组合",
      data: usSeries("存储股等权组合"),
      borderColor: palette.storage,
      backgroundColor: palette.storage,
      borderWidth: 3,
      pointRadius: 2.5,
      pointHoverRadius: 6,
      tension: 0.18,
    },
  ],
};

const usOptions: ChartOptions<"line"> = {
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
        footer: () => "2026年7月6日=100",
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: {
        maxRotation: 0,
        autoSkip: true,
        maxTicksLimit: 6,
        callback: (_, index) => usLabels[index]?.slice(5).replace("-", "/") ?? "",
      },
    },
    y: {
      min: 78,
      max: 112,
      grid: { color: palette.grid },
      ticks: { stepSize: 5 },
      title: { display: true, text: "收盘价指数" },
    },
  },
};

const routerColors = siteData.routerWeekly.map((item) => {
  if (item.model === "Kimi K3") return palette.kimi;
  if (item.model === "GLM-5.2") return palette.glm;
  if (item.rank === 1) return palette.ink;
  return "#9ca2ad";
});

const routerLabelPlugin: Plugin<"bar"> = {
  id: "routerLabels",
  afterDatasetsDraw(chart) {
    const { ctx, chartArea } = chart;
    const leader = siteData.routerWeekly[0].tokens_tn;
    ctx.save();
    ctx.font = '700 11px "PingFang SC", sans-serif';
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((element, index) => {
      const point = element.tooltipPosition(false);
      const item = siteData.routerWeekly[index];
      const share = Math.round((item.tokens_tn / leader) * 100);
      const label = `${item.tokens_tn.toFixed(3)}T  第一名的${share}%`;
      const nearRight = point.x > chartArea.right - 150;
      ctx.textAlign = nearRight ? "right" : "left";
      ctx.fillStyle = nearRight && item.rank === 1
        ? "#ffffff"
        : item.model === "Kimi K3" || item.model === "GLM-5.2"
          ? String(routerColors[index])
          : palette.ink;
      ctx.fillText(label, point.x + (nearRight ? -8 : 8), point.y);
    });
    ctx.restore();
  },
};

const routerData = {
  labels: siteData.routerWeekly.map((item) => item.model),
  datasets: [{
    label: "近7日tokens",
    data: siteData.routerWeekly.map((item) => item.tokens_tn),
    backgroundColor: routerColors,
    borderColor: routerColors,
    borderWidth: 1,
    borderRadius: 5,
    barPercentage: 0.68,
  }],
};

const routerOptions: ChartOptions<"bar"> = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  layout: { padding: { right: 118 } },
  interaction: { mode: "nearest", intersect: true },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (item) => {
          const row = siteData.routerWeekly[item.dataIndex];
          return `${row.tokens_tn.toFixed(3)}T tokens  OpenRouter第${row.rank}名`;
        },
        afterLabel: (item) => siteData.routerWeekly[item.dataIndex].availability,
      },
    },
  },
  scales: {
    x: {
      beginAtZero: true,
      max: 12.5,
      grid: { color: palette.grid },
      ticks: { callback: (value) => `${value}T` },
      title: { display: true, text: "近7日输入与输出tokens之和" },
    },
    y: {
      grid: { display: false },
      ticks: { color: palette.ink, font: { weight: 650 } },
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
  return new Date(parameterChartStart + value * oneDayMs)
    .toISOString()
    .slice(0, 10);
}

function formatDateShort(date: string) {
  return date.slice(2, 7).replace("-", "/");
}

function formatParameters(value: number) {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}T`;
  return `${value}B`;
}

function shortParameterModelName(model: string) {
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
        if (!raw || !Number.isFinite(raw.y) || point.x === null || point.y === null) return;

        const activeView = chart.scales.y.max <= 100;
        const placeBelow = point.y < chartArea.top + 30
          || (activeView && raw.model === "GLM-4.5");
        const placeLeft = point.x > chartArea.left + chartArea.width * 0.72;
        const label = compact
          ? formatParameters(raw.y)
          : `${shortParameterModelName(raw.model)}  ${formatParameters(raw.y)}`;

        ctx.font = compact
          ? '600 10px "PingFang SC", sans-serif'
          : '600 11px "PingFang SC", sans-serif';
        ctx.fillStyle = String(dataset.borderColor ?? palette.ink);
        ctx.textAlign = placeLeft ? "right" : "left";
        ctx.textBaseline = placeBelow ? "top" : "bottom";
        ctx.fillText(
          label,
          point.x + (placeLeft ? -7 : 7),
          point.y + (placeBelow ? 8 : -8),
        );
      });
    });

    ctx.restore();
  },
};

function SectionHead({
  eyebrow,
  title,
  note,
}: {
  eyebrow: string;
  title: string;
  note?: string;
}) {
  return (
    <div className="section-head">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {note ? <p className="section-note">{note}</p> : null}
    </div>
  );
}

function ParameterChart() {
  const [view, setView] = useState<"total" | "active">("total");

  const chartData = useMemo(() => {
    const field = view === "total" ? "total_params_bn" : "active_params_bn";
    return {
      datasets: parameterFamilies.map((family) => {
        const familyRows = siteData.parameters
          .filter((row) => row.family === family && row.chart_role === "mainline")
          .sort((a, b) => a.date.localeCompare(b.date));
        return {
          label: family,
          data: familyRows.flatMap((row) => {
            const value = row[field];
            return typeof value === "number"
              ? [{
                  x: dateToChartDay(row.date),
                  y: value,
                  model: row.model,
                  date: row.date,
                }]
              : [];
          }),
          borderColor: familyColors[family],
          backgroundColor: familyColors[family],
          borderWidth: 3,
          pointRadius: 5,
          pointHoverRadius: 8,
          spanGaps: false,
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
      legend: {
        position: "top",
        align: "start",
        labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 16 },
      },
      tooltip: {
        callbacks: {
          title: (items) => {
            const item = items[0];
            if (!item) return "";
            const raw = item.raw as ParameterPoint;
            return `${raw.model}  ${raw.date}`;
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
          maxRotation: 0,
          maxTicksLimit: 7,
          callback: (value) => formatDateShort(chartDayToDate(Number(value))),
        },
      },
      y: view === "total"
        ? {
            type: "linear",
            beginAtZero: true,
            min: 0,
            max: 3000,
            grid: { color: palette.grid },
            ticks: {
              stepSize: 500,
              callback: (value) => formatParameters(Number(value)),
            },
          }
        : {
            type: "linear",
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
        <button
          className={view === "total" ? "active" : ""}
          onClick={() => setView("total")}
          type="button"
        >
          总参数
        </button>
        <button
          className={view === "active" ? "active" : ""}
          onClick={() => setView("active")}
          type="button"
        >
          激活参数
        </button>
      </div>
      <div className="parameter-chart-wrap">
        <Line data={chartData} options={options} plugins={[parameterPointLabelPlugin]} />
      </div>
      {view === "total" ? (
        <p className="chart-caption">线性坐标从0开始，只连接各公司的主力通用模型；Qwen3.6 35B-A3B属于轻量开发者版本，未接入旗舰折线；Qwen3.8的2.4T来自厂商披露</p>
      ) : (
        <p className="chart-caption">线性坐标从0开始；GLM-5.2、K3和Qwen3.8没有公开激活参数，对应系列在公开数据结束处停止</p>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <nav className="top-nav" aria-label="页面导航">
        <a className="brand" href="#top">MODEL RELEASE / MARKET REACTION</a>
        <div className="nav-links">
          <a href="#timeline">纯模型股</a>
          <a href="#big-tech">互联网大厂</a>
          <a href="#compare">影响逻辑</a>
          <a href="#global">海外反应</a>
          <a href="#openrouter">调用量</a>
          <a href="#parameters">参数变化</a>
        </div>
      </nav>

      <header className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">GLM-5.2 × KIMI K3</p>
          <h1>GLM利好集中在智谱，K3后两家纯模型股同步下跌</h1>
          <p className="hero-lede">
            K3的影响范围更广，智谱跌幅同时受到解禁和配售影响
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#timeline">进入事件时间线</a>
            <span>数据截至2026年7月21日</span>
          </div>
        </div>
        <div className="hero-story" aria-label="故事概要">
          <div className="story-step">
            <span>01</span>
            <div>
              <strong>GLM形成公司利好</strong>
              <p>模型进展直接映射到智谱，MiniMax没有同步上涨</p>
            </div>
          </div>
          <div className="story-step">
            <span>02</span>
            <div>
              <strong>K3形成共同参照</strong>
              <p>两家纯模型股同步下跌，互联网大厂随后修复</p>
            </div>
          </div>
          <div className="story-step">
            <span>03</span>
            <div>
              <strong>海外归因需要拆开</strong>
              <p>存储股回撤领先，K3是同期叙事因素之一</p>
            </div>
          </div>
        </div>
      </header>

      <section className="page-section" id="timeline">
        <SectionHead
          eyebrow="01 / PURE MODEL STOCKS"
          title="GLM先把上涨集中到智谱，K3随后让两家纯模型股一起下跌"
          note="模型发布、权重开放和股票供给事件直接标在股价路径中"
        />
        <div className="chart-card stock-card">
          <div className="stock-chart-wrap">
            <Line data={stockData} options={stockOptions} plugins={[stockEventPlugin]} />
          </div>
          <p className="chart-caption">
            周末披露映射至下一交易日，7月窗口同时包含解禁和配售，因此不能把全部跌幅归因于K3
          </p>
        </div>
      </section>

      <section className="page-section split-section" id="big-tech">
        <SectionHead
          eyebrow="02 / CHINA BIG TECH"
          title="三家互联网大厂在K3后回落，7月20日同步修复"
          note="阿里、腾讯和百度统一以7月6日为100，图中标出K3与Qwen3.8"
        />
        <div className="chart-card stock-card">
          <div className="stock-chart-wrap compact-chart-wrap">
            <Line data={bigTechData} options={bigTechOptions} plugins={[bigTechEventPlugin]} />
          </div>
          <div className="market-facts" aria-label="7月20日涨跌幅">
            <span><strong>阿里</strong> +3.7%</span>
            <span><strong>腾讯</strong> +3.5%</span>
            <span><strong>百度</strong> +2.5%</span>
          </div>
          <p className="chart-caption">
            7月20日三家公司一起上涨，阿里的单日涨幅无法单独识别为Qwen3.8影响
          </p>
        </div>
      </section>

      <section className="page-section explanation-section" id="compare">
        <SectionHead
          eyebrow="03 / WHY IT CHANGED"
          title="GLM是智谱的公司事件，K3成为两家纯模型公司的共同参照"
        />
        <div className="reason-grid">
          <article>
            <span className="reason-number">01</span>
            <h3>GLM只映射到智谱</h3>
            <p>GLM产品开放和权重开源属于智谱自身进展，直接进入智谱的公司预期</p>
          </article>
          <article>
            <span className="reason-number">02</span>
            <h3>K3改变同业比较</h3>
            <p>K3提供新的能力和价格基准，智谱与MiniMax同步下跌支持竞争参照扩散到纯模型公司</p>
          </article>
          <article>
            <span className="reason-number">03</span>
            <h3>智谱叠加股票供给</h3>
            <p>解禁与配售先于K3发生，智谱跌幅包含竞争重估和流通盘扩大两类压力</p>
          </article>
        </div>

        <div className="route-panel">
          <div className="route-intro">
            <p className="eyebrow">MODEL ROUTES</p>
            <h3>五家公司已经走出不同路线</h3>
          </div>
          <div className="route-list">
            {siteData.paths.map((item) => (
              <article key={item.model_family}>
                <strong>{item.model_family}</strong>
                <p>{item.simple_position}</p>
                <span>{item.distribution}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="page-section" id="global">
        <SectionHead
          eyebrow="04 / US MARKET ATTRIBUTION"
          title="存储股在K3发布前已经下跌，7月16日又跌9.1%"
          note="用纳指、NVIDIA和存储股组合区分大盘、芯片龙头与存储板块"
        />
        <div className="chart-card us-card">
          <div className="us-chart-wrap">
            <Line data={usData} options={usOptions} plugins={[usEventPlugin]} />
          </div>
          <div className="market-facts" aria-label="7月16日涨跌幅">
            <span><strong>存储股组合</strong> -9.1%</span>
            <span><strong>NVIDIA</strong> -2.4%</span>
            <span><strong>纳指</strong> -1.5%</span>
          </div>
          <p className="chart-caption">
            存储组合由Micron、SanDisk和Western Digital各自归一后等权计算；7月7日同类股票已经出现下跌，K3被媒体列为7月17日的同期因素之一，现有价格路径无法识别K3的独立影响
          </p>
        </div>
      </section>

      <section className="page-section router-section" id="openrouter">
        <SectionHead
          eyebrow="05 / OPENROUTER WEEKLY USAGE"
          title="OpenRouter近7日全球第一为腾讯HY3，K3调用量相当于第一名的5%"
          note="统一使用同一近7日窗口，输入与输出tokens相加，页面读取时间为2026年7月21日"
        />
        <div className="chart-card router-chart-card">
          <div className="router-chart-wrap">
            <Bar data={routerData} options={routerOptions} plugins={[routerLabelPlugin]} />
          </div>
          <p className="chart-caption">
            K3在窗口内只上线5天，当前调用量仍低于GLM-5.2约85%；Qwen3.8尚未进入OpenRouter，图中保留Qwen3.7 Max作为可调用参照
          </p>
        </div>
      </section>

      <section className="page-section" id="parameters">
        <SectionHead
          eyebrow="06 / PARAMETER PATH"
          title="K3和Qwen3.8把国产旗舰模型推到2T以上"
          note="Qwen3.8为2.4T预览版，激活参数和开放权重时间尚未披露"
        />
        <ParameterChart />
      </section>

      <section className="tracking-section">
        <div>
          <p className="eyebrow">NEXT RELEASE</p>
          <h2>下一次模型发布继续沿用同一把尺子</h2>
        </div>
        <div className="tracking-list">
          <span>发布时间与首个交易日</span>
          <span>事件前后的完整股价路径</span>
          <span>解禁、配售和成交量</span>
          <span>OpenRouter调用与供应商数</span>
          <span>API价格与可比收入</span>
        </div>
      </section>

      <footer>
        <div>
          <strong>GLM-5.2 × Kimi K3</strong>
          <p>港股与美股数据截至2026年7月20日，OpenRouter页面截至2026年7月21日</p>
        </div>
        <details>
          <summary>查看来源与口径</summary>
          <div className="source-links">
            <a href="https://docs.bigmodel.cn/cn/update/new-releases" target="_blank" rel="noreferrer">GLM发布记录</a>
            <a href="https://www.kimi.com/blog/kimi-k3" target="_blank" rel="noreferrer">Kimi K3官方博客</a>
            <a href="https://openrouter.ai/rankings" target="_blank" rel="noreferrer">OpenRouter周调用排行</a>
            <a href="https://apnews.com/article/e1c646be279423406586c67c79e738e4" target="_blank" rel="noreferrer">7月16日美股收盘报道</a>
            <a href="https://apnews.com/article/65449e9565fba441a617f9517e097f5a" target="_blank" rel="noreferrer">7月17日美股与K3报道</a>
            <a href="https://api-docs.deepseek.com/news/news260424/" target="_blank" rel="noreferrer">DeepSeek参数资料</a>
            <a href="https://huggingface.co/Qwen/Qwen3.5-397B-A17B" target="_blank" rel="noreferrer">Qwen3.5 397B官方模型卡</a>
            <a href="https://huggingface.co/Qwen/Qwen3.6-35B-A3B" target="_blank" rel="noreferrer">Qwen3.6 35B官方模型卡</a>
            <a href="https://docs.qwencloud.com/token-plan/overview" target="_blank" rel="noreferrer">Qwen3.8官方预览入口</a>
            <a href="https://docs.qwencloud.com/developer-guides/getting-started/text-generation-models" target="_blank" rel="noreferrer">Qwen3.8官方模型说明</a>
            <a href="https://x.com/Alibaba_Qwen/status/2078759124914098291" target="_blank" rel="noreferrer">Qwen3.8官方公告</a>
            <a href="https://ca.investing.com/indices/nasdaq-composite-historical-data" target="_blank" rel="noreferrer">纳斯达克历史行情</a>
            <a href="https://ca.investing.com/equities/nvidia-corp-historical-data" target="_blank" rel="noreferrer">NVIDIA历史行情</a>
            <a href="https://stockanalysis.com/quote/hkg/9988/history/" target="_blank" rel="noreferrer">阿里港股行情</a>
            <a href="https://stockanalysis.com/quote/hkg/0700/history/" target="_blank" rel="noreferrer">腾讯港股行情</a>
            <a href="https://stockanalysis.com/quote/hkg/9888/history/" target="_blank" rel="noreferrer">百度港股行情</a>
            <a href="https://stockanalysis.com/stocks/mu/history/" target="_blank" rel="noreferrer">Micron历史行情</a>
            <a href="https://stockanalysis.com/stocks/sndk/history/" target="_blank" rel="noreferrer">SanDisk历史行情</a>
            <a href="https://stockanalysis.com/stocks/wdc/history/" target="_blank" rel="noreferrer">Western Digital历史行情</a>
          </div>
          <p>股价图按窗口首日归一为100，周末发布映射到下一交易日；事件标注用于定位时间，不代表单一因果归属</p>
        </details>
      </footer>
    </main>
  );
}
