import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the full impact analysis", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>中国旗舰模型即时影响追踪<\/title>/i);
  assert.match(html, /29天，中国模型与全球第一的差距由14分缩至3分/);
  assert.match(html, /id="capability"/);
  assert.match(html, /id="pricing"/);
  assert.match(html, /id="usage"/);
  assert.match(html, /id="ecosystem"/);
  assert.match(html, /id="capital"/);
  assert.match(html, /id="routes"/);
  assert.match(html, /id="appendix"/);
});

test("keeps the evidence data and source links in the published page", async () => {
  const [page, data] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/data.ts", import.meta.url), "utf8"),
  ]);

  assert.match(data, /"bigTechFull"/);
  assert.match(data, /"usDayCompare"/);
  assert.match(data, /"存储股等权组合"/);
  assert.match(data, /"routerWeekly"/);
  assert.match(data, /"apiPricing"/);
  assert.match(data, /"腾讯 HY3 免费版"/);
  assert.match(data, /"Kimi K3", "tokens_tn": 0\.741/);
  assert.match(data, /"previous_model": "Kimi K2\.6"/);
  assert.match(data, /"current_model": "Kimi K3"/);
  assert.match(data, /"current_input_usd_per_mtok": 3/);
  assert.match(data, /"current_output_usd_per_mtok": 15/);
  assert.match(data, /"date": "2026-07-21"/);
  assert.match(data, /"close": 1219/);
  assert.match(data, /"close": 222\.4/);
  assert.match(page, /Artificial Analysis/i);
  assert.match(page, /Qwen3\.7 Max", score: 46/);
  assert.match(page, /Claude Fable 5\*", score: 60/);
  assert.match(page, /GPT-5\.6 Sol", score: 59/);
  assert.match(page, /Claude Opus 4\.8", score: 56/);
  assert.match(page, /Kimi K3", score: 57/);
  assert.match(page, /Qwen3\.8 Max Preview/);
  assert.match(page, /按量价尚未公布/);
  assert.doesNotMatch(page, /老板只需要记住三句话/);
  assert.doesNotMatch(page, /AA每任务成本/);
  assert.match(page, /K3一台DGX B200装不下可用的MXFP4部署/);
  assert.match(page, /约1\.49TB/);
  assert.match(page, /官方建议64个以上加速器的超节点/);
  assert.match(page, /https:\/\/docs\.z\.ai\/guides\/overview\/pricing/);
  assert.match(page, /https:\/\/api-docs\.deepseek\.com\/quick_start\/pricing/);
  assert.match(page, /https:\/\/openrouter\.ai\/rankings/);
  assert.match(page, /https:\/\/stockanalysis\.com\/quote\/hkg\/9988\/history\//);
});
