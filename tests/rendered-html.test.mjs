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
  assert.match(html, /29天，中国模型与全球第一的差距由16分缩至3分/);
  assert.match(html, /id="capability"/);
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
  assert.match(data, /"腾讯 HY3 免费版"/);
  assert.match(data, /"Kimi K3", "tokens_tn": 0\.741/);
  assert.match(page, /Artificial Analysis/i);
  assert.match(page, /https:\/\/openrouter\.ai\/rankings/);
  assert.match(page, /https:\/\/stockanalysis\.com\/quote\/hkg\/9988\/history\//);
});
