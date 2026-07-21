# GLM-5.2与Kimi K3市场反应

这个网站比较GLM-5.2、Kimi K3和Qwen3.8发布前后的市场反应，并把股价、OpenRouter调用量和模型参数放在同一条时间线中

## 打开网站

[GitHub Pages网站](https://xuegao0305-droid.github.io/glm-k3-market-reaction/)

## 页面内容

- 智谱AI、MiniMax、阿里巴巴、腾讯和百度的同尺股价路径，并在图中标出关键事件
- 五家模型统一按重点任务和官方公开依据比较，不用开放权重充当路线标签
- 7月7日与7月16日的纳斯达克、NVIDIA和存储股单日涨跌，用于判断K3能否独立解释美股回撤
- OpenRouter近7日调用量，并显示K3、GLM与全球第一的差距
- 国内旗舰模型总参数和激活参数的时间变化

## 数据口径

港股和美股数据截至2026年7月20日，OpenRouter数据截至2026年7月21日

国内五家公司均以2026年6月12日为100，周末发布映射到下一交易日，事件标记只用于定位时间

美股图比较两个交易日的单日收益，存储股组合由Micron、SanDisk和Western Digital等权计算

参数图使用从0开始的线性坐标，旗舰模型、轻量模型和专项模型分开处理

## 本地运行

```bash
npm install
npm run dev
```

生成GitHub Pages使用的静态网站

```bash
npx vite build --config portable/vite.config.ts
```
