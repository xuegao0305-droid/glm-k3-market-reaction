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
  PointElement,
  LineElement,
  BarElement,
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
};

const valueLabelPlugin: Plugin<"bar"> = {
  id: "valueLabels",
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    ctx.save();
    ctx.font = '600 12px "PingFang SC", sans-serif';
    chart.data.datasets.forEach((dataset, datasetIndex) => {
      const meta = chart.getDatasetMeta(datasetIndex);
      meta.data.forEach((element, index) => {
        const value = Number(dataset.data[index]);
        if (!Number.isFinite(value)) return;
        const point = element.tooltipPosition(false);
        if (point.x === null || point.y === null) return;
        const suffix = (dataset as typeof dataset & { valueSuffix?: string })
          .valueSuffix ?? "";
        ctx.fillStyle = palette.ink;
        ctx.textBaseline = "middle";
        ctx.textAlign = value >= 0 ? "left" : "right";
        const x = point.x + (value >= 0 ? 8 : -8);
        ctx.fillText(`${value > 0 ? "+" : ""}${value.toFixed(2)}${suffix}`, x, point.y);
      });
    });
    ctx.restore();
  },
};

const stockLabels = siteData.marketTrend
  .filter((row) => row.company === "智谱AI")
  .map((row) => row.date);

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

const impactLabels = ["智谱AI 首日", "智谱AI 两日", "MiniMax 首日", "MiniMax 两日"];
const impactData = {
  labels: impactLabels,
  datasets: [
    {
      label: "GLM-5.2",
      data: [31.53, 35.36, 5.74, 6.19],
      backgroundColor: palette.glm,
      borderRadius: 7,
      barThickness: 19,
      valueSuffix: "pp",
    },
    {
      label: "Kimi K3",
      data: [-24.12, -40.77, -11.25, -22.87],
      backgroundColor: palette.kimi,
      borderRadius: 7,
      barThickness: 19,
      valueSuffix: "pp",
    },
  ],
};

const impactOptions: ChartOptions<"bar"> = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  layout: { padding: { left: 50, right: 56 } },
  plugins: {
    legend: {
      position: "bottom",
      labels: { usePointStyle: true, boxWidth: 8, padding: 18 },
    },
    tooltip: {
      callbacks: {
        label: (item) => `${item.dataset.label}  ${Number(item.raw).toFixed(2)}个百分点`,
      },
    },
  },
  scales: {
    x: {
      min: -48,
      max: 43,
      grid: { color: palette.grid },
      title: { display: true, text: "个股收益减恒生科技收益，百分点" },
    },
    y: { grid: { display: false } },
  },
};

const usColors: Record<string, string> = {
  主要指数: "#7c8697",
  芯片: palette.gold,
  平台与模型映射: "#5874a7",
};

const usData = {
  labels: siteData.usMarket.map((row) => row.security),
  datasets: [
    {
      label: "7月17日涨跌幅",
      data: siteData.usMarket.map((row) => row.return_pct),
      backgroundColor: siteData.usMarket.map((row) => usColors[row.category]),
      borderRadius: 6,
      barThickness: 16,
      valueSuffix: "%",
    },
  ],
};

const usOptions: ChartOptions<"bar"> = {
  indexAxis: "y",
  responsive: true,
  maintainAspectRatio: false,
  layout: { padding: { left: 48, right: 48 } },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (item) => `${Number(item.raw).toFixed(2)}%`,
        afterLabel: (item) => siteData.usMarket[item.dataIndex]?.confounder ?? "",
      },
    },
  },
  scales: {
    x: {
      min: -6.2,
      max: 0.8,
      grid: { color: palette.grid },
      title: { display: true, text: "单日涨跌幅，%" },
    },
    y: { grid: { display: false } },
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
    .replace("Qwen3.5-397B-A17B", "Qwen3.5");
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

        const placeBelow = point.y < chartArea.top + 30 || raw.model === "GLM-4.5";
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
        <p className="chart-caption">线性坐标从0开始，只连接各公司的主力通用模型；Qwen3.6 35B-A3B属于轻量开发者版本，未接入旗舰折线</p>
      ) : (
        <p className="chart-caption">线性坐标从0开始；GLM-5.2和K3没有公开激活参数，两个系列在公开数据结束处停止</p>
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
          <a href="#timeline">时间线</a>
          <a href="#compare">影响比较</a>
          <a href="#global">海外反应</a>
          <a href="#parameters">参数变化</a>
        </div>
      </nav>

      <header className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">GLM-5.2 × KIMI K3</p>
          <h1>GLM抬高智谱溢价，K3把竞争折价扩到两家公司</h1>
          <p className="hero-lede">
            同一窗口比较后，GLM在智谱首日更强，K3在两日持续性和影响范围上更强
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
              <strong>稀缺性形成</strong>
              <p>GLM的模型进展和上市进度同时进入股价</p>
            </div>
          </div>
          <div className="story-step">
            <span>02</span>
            <div>
              <strong>竞争参照改变</strong>
              <p>K3提供了新的能力、价格和开发者选择</p>
            </div>
          </div>
          <div className="story-step">
            <span>03</span>
            <div>
              <strong>估值重新分配</strong>
              <p>第二个交易日的下跌集中在两家纯模型公司</p>
            </div>
          </div>
        </div>
      </header>

      <section className="page-section" id="timeline">
        <SectionHead
          eyebrow="01 / MARKET PATH"
          title="GLM先把上涨集中到智谱，K3随后让两家纯模型股一起下跌"
        />
        <div className="event-strip" aria-label="事件时间线">
          <article className="event-card blue">
            <time>06 / 13</time>
            <strong>GLM产品开放</strong>
            <span>首个交易日为6月15日</span>
          </article>
          <article className="event-card blue">
            <time>06 / 17</time>
            <strong>权重开源</strong>
            <span>科创板辅导同日验收</span>
          </article>
          <article className="event-card neutral">
            <time>07 / 08</time>
            <strong>解禁与配售</strong>
            <span>MiniMax次日解禁</span>
          </article>
          <article className="event-card red">
            <time>07 / 16</time>
            <strong>K3发布</strong>
            <span>产品与API上线</span>
          </article>
          <article className="event-card red">
            <time>07 / 20</time>
            <strong>第二日继续下跌</strong>
            <span>指数当日已经反弹</span>
          </article>
        </div>
        <div className="chart-card stock-card">
          <div className="stock-chart-wrap">
            <Line data={stockData} options={stockOptions} />
          </div>
          <p className="chart-caption">
            7月窗口同时包含解禁和配售，市场反应由模型竞争与股票供给共同影响
          </p>
        </div>
      </section>

      <section className="page-section split-section" id="compare">
        <SectionHead
          eyebrow="02 / FAIR WINDOW"
          title="GLM赢在智谱首日，K3赢在其余三组"
          note="两次发布都使用首日和两个交易日，并扣除恒生科技指数"
        />
        <div className="chart-card impact-card">
          <div className="impact-chart-wrap">
            <Bar data={impactData} options={impactOptions} plugins={[valueLabelPlugin]} />
          </div>
        </div>
      </section>

      <section className="page-section explanation-section">
        <SectionHead
          eyebrow="03 / WHY IT CHANGED"
          title="三件事让同一家公司先享受溢价，再承受折价"
        />
        <div className="reason-grid">
          <article>
            <span className="reason-number">01</span>
            <h3>上市映射不同</h3>
            <p>智谱可以直接交易，Kimi仍是非上市公司，模型利好和竞争压力都会先进入智谱股价</p>
          </article>
          <article>
            <span className="reason-number">02</span>
            <h3>预期基准改变</h3>
            <p>GLM建立了稀缺性定价，K3让投资者重新比较谁能持续领先并把调用转成收入</p>
          </article>
          <article>
            <span className="reason-number">03</span>
            <h3>流通盘扩大</h3>
            <p>解禁和配售先于K3出现，两只股票对负面信息的敏感度已经上升</p>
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
          eyebrow="04 / GLOBAL REACTION"
          title="美国科技股同步承压，单日跌幅同时受油价、财报和公司事件影响"
        />
        <div className="global-grid">
          <div className="chart-card us-card">
            <div className="us-chart-wrap">
              <Bar data={usData} options={usOptions} plugins={[valueLabelPlugin]} />
            </div>
            <div className="legend-row" aria-label="美国市场分类图例">
              <span><i className="legend-index" />主要指数</span>
              <span><i className="legend-chip" />芯片</span>
              <span><i className="legend-platform" />平台与模型映射</span>
            </div>
          </div>

          <aside className="router-card">
            <p className="eyebrow">OPENROUTER</p>
            <h3>K3发布初期的粗略日均调用与GLM接近</h3>
            <div className="router-visual">
              {siteData.router.map((item) => (
                <div className="router-row" key={item.model}>
                  <div className="router-row-head">
                    <strong>{item.model}</strong>
                    <span>{item.rough_daily_bn}B tokens / 日</span>
                  </div>
                  <div className="router-track">
                    <span
                      className={item.model.startsWith("GLM") ? "router-glm" : "router-kimi"}
                      style={{ width: `${(item.rough_daily_bn / 112) * 100}%` }}
                    />
                  </div>
                  <div className="router-meta">
                    <span>{item.days_observed}天观察期</span>
                    <span>{item.providers}家供应商</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="router-note">
              K3包含发布脉冲，并且只有一家供应商，页面当时提示容量受限和频繁429
            </p>
          </aside>
        </div>
      </section>

      <section className="page-section" id="parameters">
        <SectionHead
          eyebrow="05 / PARAMETER PATH"
          title="主力通用模型的总参数差距正在拉大"
          note="折线按真实时间和真实比例绘制，模型名与参数量直接标在数据点旁"
        />
        <ParameterChart />
      </section>

      <section className="tracking-section">
        <div>
          <p className="eyebrow">NEXT RELEASE</p>
          <h2>下一次模型发布继续沿用同一把尺子</h2>
        </div>
        <div className="tracking-list">
          <span>发布和开放权重是否同步</span>
          <span>首日与两日相对收益</span>
          <span>解禁、配售和成交量</span>
          <span>OpenRouter调用与供应商数</span>
          <span>API价格与可比收入</span>
        </div>
      </section>

      <footer>
        <div>
          <strong>GLM-5.2 × Kimi K3</strong>
          <p>港股数据截至2026年7月20日，OpenRouter页面截至2026年7月21日</p>
        </div>
        <details>
          <summary>查看来源与口径</summary>
          <div className="source-links">
            <a href="https://docs.bigmodel.cn/cn/update/new-releases" target="_blank" rel="noreferrer">GLM发布记录</a>
            <a href="https://www.kimi.com/blog/kimi-k3" target="_blank" rel="noreferrer">Kimi K3官方博客</a>
            <a href="https://openrouter.ai/z-ai/glm-5.2" target="_blank" rel="noreferrer">OpenRouter GLM-5.2</a>
            <a href="https://openrouter.ai/moonshotai/kimi-k3" target="_blank" rel="noreferrer">OpenRouter Kimi K3</a>
            <a href="https://www.boursorama.com/bourse/actualites/wall-street-cloture-en-baisse-doutes-renouveles-sur-l-ia-1d61b588e430a0ab8d12ce92695afb2f" target="_blank" rel="noreferrer">美国市场收盘报道</a>
            <a href="https://api-docs.deepseek.com/news/news260424/" target="_blank" rel="noreferrer">DeepSeek参数资料</a>
            <a href="https://huggingface.co/Qwen/Qwen3.5-397B-A17B" target="_blank" rel="noreferrer">Qwen3.5 397B官方模型卡</a>
            <a href="https://huggingface.co/Qwen/Qwen3.6-35B-A3B" target="_blank" rel="noreferrer">Qwen3.6 35B官方模型卡</a>
          </div>
          <p>相对收益等于个股事件收益减恒生科技指数事件收益，首日和两日窗口按香港交易日收盘价计算</p>
        </details>
      </footer>
    </main>
  );
}
