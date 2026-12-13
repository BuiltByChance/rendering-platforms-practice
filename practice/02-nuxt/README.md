# 02　Nuxt 把服务端页面、纯客户端工作台和静态帮助放在一起

[← 上一章](../01-next/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-02)　·　[下一章 →](../03-gatsby/README.md)

**验收目标**　用 routeRules 指定三个页面的渲染方式，区分查看响应与观察实时 DOM。

**实测**　Nuxt 4 与 Nitro 生产包。对照首个 HTTP 文档、预生成文件、浏览器水合和再次取数

<details>
<summary>本章文件 · 8 份</summary>

- [app/app.vue](app/app.vue)
- [app/pages/desk.vue](app/pages/desk.vue)
- [app/pages/help.vue](app/pages/help.vue)
- [app/pages/index.vue](app/pages/index.vue)
- [nuxt.config.ts](nuxt.config.ts)
- [package.json](package.json)
- [server/api/stock.get.ts](server/api/stock.get.ts)
- [start.mjs](start.mjs)

</details>

<a id="learn-f0803"></a><a id="learn-f0805"></a>

**先读懂这一步**　[Nuxt.js](../../learn/nuxt.md)　·　[CSR](../../learn/csr.md)

<details>
<summary>先修回顾与原始资料 · Nuxt.js / CSR</summary>

**Nuxt.js（Nuxt，Vue）**　Nuxt 基于 Vue，提供文件路由、数据获取和通用渲染。服务端先生成 HTML，浏览器再执行相应代码以接管交互，这一步称为水合。

[nuxt.com](https://nuxt.com/docs/4.x/getting-started/introduction)　·　[独立练习](#try-f0803)

**CSR（Client-Side Rendering，客户端渲染）**　客户端渲染把主要界面的生成交给浏览器。浏览器先取得网页入口和必要脚本，再获取数据并更新 DOM。

[nextjs.org](https://nextjs.org/docs/pages/building-your-application/rendering/client-side-rendering)　·　[独立练习](#try-f0805)

</details>

进入本章，用 Node.js 24 依次运行 `npm install`、`npm run build`、`npm start`。打开 `http://127.0.0.1:8372/`。代码中用 [start.mjs](start.mjs) 给 Nitro 的 Node 产物设置本机地址。开发时另用 `npm run dev`。

**[nuxt.config.ts](nuxt.config.ts)**

```ts
export default defineNuxtConfig({
  compatibilityDate:'2025-07-15',
  devtools:{enabled:false},
  routeRules:{
    '/help':{prerender:true},
    '/desk':{ssr:false}
  }
})
```
**[app/app.vue](app/app.vue)**

```vue
<template><NuxtPage/></template>
```

NuxtPage 显示文件路由匹配的页面。app/pages 存页面，server/api 存服务端处理器。先比较这三次 GET，各自在浏览器网络面板选择 Document 看 Response，再切到 Elements 看运行后的节点。

| 路径 | 第一份 HTML 里找什么 | 开启脚本后再检查 |
| --- | --- | --- |
| / | 可售、6 以及生成时间 | 按钮发起一次新查询，时间变化 |
| /desk | 尚无「本机待办」标题的 h1 | Vue 在浏览器渲染，按钮增加计数 |
| /help | 配送说明 | 在 .output/public/help 中也能找到构建文件 |

## 请求和水合为何不必取两次数据

**[server/api/stock.get.ts](server/api/stock.get.ts)**

```ts
export default defineEventHandler((event)=>{
  if(getQuery(event).sku!=='A'){
    throw createError({statusCode:404,statusMessage:'Unknown SKU'})
  }
  setResponseHeader(event,'Cache-Control','no-store')
  return {sku:'A',left:6,at:new Date().toISOString()}
})
```
**[app/pages/index.vue](app/pages/index.vue)**

```vue
<script setup>
const {data,error,refresh,status}=await useFetch('/api/stock',{query:{sku:'A'}})
</script>
<template>
  <main>
    <h1>装订手册</h1>
    <p v-if="error">暂时无法读取</p>
    <p v-else-if="data">可售 <strong>{{data.left}}</strong> 本 · <time>{{data.at}}</time></p>
    <button :disabled="status==='pending'" @click="refresh()">重新查库存</button>
    <a href="/desk">工作台</a> · <a href="/help">帮助</a>
  </main>
</template>
```

`.get.ts` 把方法限定为 GET。用 `/api/stock?sku=A` 确认数据，再把 A 改 B 观察 404。useFetch 会让服务端取到的数据跟随页面负载送到客户端，水合时可复用。点「重新查库存」才显式刷新。检查 Network 的 Fetch/XHR，避免在挂载钩子里再取一遍同样数据。若按钮一直禁用，检查请求状态和服务端响应。让前端传入 B，确认错误分支可读。

## 纯客户端渲染和静态页的代价

**[app/pages/desk.vue](app/pages/desk.vue)**

```vue
<script setup>
const n=ref(0)
</script>
<template>
  <main><h1>本机待办</h1><button @click="n++">已完成 {{n}}</button></main>
</template>
```
**[app/pages/help.vue](app/pages/help.vue)**

```vue
<template><main><h1>配送说明</h1><p>演示区满两本免运费。</p></main></template>
```

`ssr:false` 的工作台先收到外壳，等脚本运行才出现内容。适合依赖浏览器能力的界面，网络慢时需要可理解的等待和失败反馈。页面渲染策略无法提供访问控制，接口必须独立验证访问者。`prerender:true` 在构建时生成帮助页。修改配送文案却不重新构建，原生产产物仍然保留旧文案。

首页调用服务器 API。只复制 .output/public 到静态空间会丢失运行时处理器。发布混合站要使用对应的服务器或平台预设。若只交付静态站，把所需数据改到构建期或可访问的独立服务。

## 不看提示重做

做 `/about`、`/preview` 和 `/api/price?sku=A`。前者输出可单独保存的静态 HTML，预览页由浏览器生成并展示报价，未知商品显示可恢复的错误。提交三份响应与最终 DOM 的区别。

<details>
<summary>关键检查</summary>

增加两个 app/pages 文件和 server/api/price.get.ts。配置 about 的 prerender 与 preview 的 ssr:false。预览页把 A 作为可修改的 ref，给 useFetch 的 query 传入响应式值，展示 pending、error、data 三类结果。依次测试 A、B、A。关闭 JavaScript 再加载两个页面，只有静态页正文仍应出现在首个文档中。

</details>

[渲染与路由规则](https://nuxt.com/docs/4.x/guide/concepts/rendering) · [取数与水合](https://nuxt.com/docs/4.x/getting-started/data-fetching) · [server 目录](https://nuxt.com/docs/4.x/directory-structure/server)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0803"></a>

### Nuxt.js（Nuxt，Vue）

给 Nuxt 增加一个预生成的 /about 和只能在浏览器渲染的 /preview，用同一套方法验证。

<details>
<summary>核对做法与结果</summary>

添加两个 app/pages 文件，并在 routeRules 分别设 prerender 与 ssr:false。构建后查 .output/public 和响应正文，最后用浏览器确认客户端挂载成功。开发模式的结果不能代替生产验证。

[回看讲解](#learn-f0803)

</details>

<a id="try-f0805"></a>

### CSR（Client-Side Rendering，客户端渲染）

关闭 JavaScript 分别打开 Nuxt 的 /desk 与预渲染帮助页，再恢复执行。

<details>
<summary>核对做法与结果</summary>

查看原始响应里的实际正文，记录应用外壳与有意义内容的差别。纯客户端页的业务内容依赖脚本执行，重新允许脚本后再检查 DOM。网络面板有 200 不代表内容已能阅读。

[回看讲解](#learn-f0805)

</details>

---

[← 上一章](../01-next/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-02)　·　[下一章 →](../03-gatsby/README.md)
