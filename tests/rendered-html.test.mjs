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

test("server-renders the full market analysis", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>GLM-5\.2与Kimi K3市场反应<\/title>/i);
  assert.match(html, /纯模型股对GLM和K3更敏感/);
  assert.match(html, /id="timeline"/);
  assert.match(html, /id="routes"/);
  assert.match(html, /id="global"/);
  assert.match(html, /id="openrouter"/);
  assert.match(html, /id="parameters"/);
  assert.match(html, /OpenRouter近7日全球第一为腾讯HY3/);
  assert.match(html, /存储股在K3发布前已跌6.6%/);
});

test("keeps comparison data and source links in the published page", async () => {
  const [page, data] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/data.ts", import.meta.url), "utf8"),
  ]);

  assert.match(data, /"bigTechFull"/);
  assert.match(data, /"usDayCompare"/);
  assert.match(data, /"存储股等权组合"/);
  assert.match(data, /"routerWeekly"/);
  assert.match(data, /"腾讯 HY3 免费版"/);
  assert.match(data, /"Kimi K3", "tokens_tn": 0\.550/);
  assert.match(page, /https:\/\/openrouter\.ai\/rankings/);
  assert.match(page, /https:\/\/stockanalysis\.com\/quote\/hkg\/9988\/history\//);
  assert.match(page, /https:\/\/apnews\.com\/article\/65449e9565fba441a617f9517e097f5a/);
});
