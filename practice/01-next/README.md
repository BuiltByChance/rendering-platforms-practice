# 01　Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成

[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-nuxt/README.md)

**验收目标**　给目录、库存与促销选择不同生成时机，拿响应正文和二次请求证明选择生效。

**实测**　Next.js 16 App Router。生产构建与本地 Node 服务，比较三条路由的时间戳、交互按钮与 API 200 / 404

<details>
<summary>本章文件 · 7 份</summary>

- [app/api/stock/route.js](app/api/stock/route.js)
- [app/buy.jsx](app/buy.jsx)
- [app/deals/page.jsx](app/deals/page.jsx)
- [app/layout.jsx](app/layout.jsx)
- [app/live/page.jsx](app/live/page.jsx)
- [app/page.jsx](app/page.jsx)
- [package.json](package.json)

</details>

<a id="learn-f0801"></a><a id="learn-f0802"></a><a id="learn-f0804"></a>

**先读懂这一步**　[元框架](../../learn/meta-frameworks.md)　·　[Next.js](../../learn/nextjs.md)　·　[混合渲染模式](../../learn/hybrid-rendering.md)

<details>
<summary>先修回顾与原始资料 · 元框架 / Next.js / 混合渲染模式</summary>

**元框架（Meta-Framework）**　元框架建立在界面库或框架之上，为路由、数据获取、页面渲染、构建与部署提供组合方案。开发者可以围绕页面组织业务。

[react.dev](https://react.dev/learn/creating-a-react-app)　·　[独立练习](#try-f0801)

**Next.js（React）**　Next.js 的 App Router 默认用服务端组件组织页面和布局。需要状态、事件和浏览器能力的部分，可通过 `'use client'` 划定客户端模块边界。

[nextjs.org](https://nextjs.org/docs/app/getting-started/server-and-client-components)　·　[独立练习](#try-f0802)

**混合渲染模式（Hybrid Rendering）**　混合渲染允许同一应用为不同路由或区域选择生成时机和缓存方式。关键条件是数据新鲜度、共享范围与交互需求。

[nuxt.com](https://nuxt.com/docs/4.x/guide/concepts/rendering)　·　[独立练习](#try-f0804)

</details>

React 能表达组件。再把 URL、文件约定、服务端能力、编译与渲染策略结合起来，就能让同一套站点按页面选生成时机。样例固定业务值，仅用时间戳标记 HTML 在何时生成，免去连接数据库。机器需 Node.js 24 与 npm。本章保留 Next.js 默认的非 Cache Components 配置。

```sh
npm install
npm run build
npm start
```

在构建摘要里找 `/`、`/live`、`/deals` 和 `/api/stock`。服务在 `http://127.0.0.1:8371`。测试缓存要跑生产构建，`npm run dev` 可用于日常改动。用地址栏或第二个终端直接取响应，避开客户端导航缓存。

## 目录在构建时生成，浏览器接管按钮

<a id="learn-f0807"></a>

**先读懂这一步**　[SSG](../../learn/ssg.md)

<details>
<summary>先修回顾与原始资料 · SSG</summary>

**SSG（Static Site Generation，静态站点生成）**　静态站点生成把页面生成工作提前到构建阶段。构建得到的 HTML 能被重复分发，适合内容相对稳定且可公开共享的页面。

[nextjs.org](https://nextjs.org/docs/pages/building-your-application/rendering/static-site-generation)　·　[独立练习](#try-f0807)

</details>

**[app/layout.jsx](app/layout.jsx)**

```jsx
export default function Layout({children}){
  return <html lang="zh-CN"><body>
    <nav><a href="/">目录</a> · <a href="/live">实时库存</a> · <a href="/deals">促销</a></nav>
    <main>{children}</main>
  </body></html>;
}
```
**[app/page.jsx](app/page.jsx)**

```jsx
import Buy from './buy';
export default function Catalog(){
  return <>
    <h1>装订手册 · SKU A</h1>
    <p>构建时间 <time>{new Date().toISOString()}</time></p>
    <Buy/>
  </>;
}
```
**[app/buy.jsx](app/buy.jsx)**

```jsx
'use client';
import {useState} from 'react';
export default function Buy(){
  const [n,set]=useState(0);
  return <button onClick={()=>set(x=>x+1)}>加入书单 {n}</button>;
}
```

目录的 page 决定该路由内容。根布局提供 html、body 与共享导航。先在浏览器查看网页源代码，搜索「装订手册」和 time。刷新几次时间应保持不变。再点击加入书单两次，数字从 0 变到 2。刷新后归零，因为状态仅保存在该组件实例。

按钮文件标记 `'use client'`，事件代码需要发到浏览器。首屏仍然可以含有服务端生成的按钮 HTML。禁用脚本重新加载，按钮文字可见但点按无响应。这个过程把交互边界和首屏生成时机分开验证。跨边界传值应可序列化，敏感配置留在服务端。

## 库存等请求到来再生成

<a id="learn-f0806"></a>

**先读懂这一步**　[SSR](../../learn/ssr.md)

<details>
<summary>先修回顾与原始资料 · SSR</summary>

**SSR（Server-Side Rendering，服务端渲染）**　服务端渲染按请求生成页面 HTML，可以结合本次请求的上下文取数。浏览器收到内容后，仍可下载脚本接管后续交互。

[nextjs.org](https://nextjs.org/docs/pages/building-your-application/rendering/server-side-rendering)　·　[独立练习](#try-f0806)

</details>

**[app/live/page.jsx](app/live/page.jsx)**

```jsx
import {connection} from 'next/server';
export default async function Live(){
  await connection();
  return <><h1>A · 库存 6</h1><time>{new Date().toISOString()}</time></>;
}
```

`await connection()` 让下面的工作等真实请求到来。连续两次获取 `/live`，time 内容随请求变化。真实项目会在这里查询最新库存，还要单独检查上游与数据缓存策略。仅改成动态页面无法让缓存中的数据库结果变新，结算时仍应在写入侧校验库存。

## 促销页面容忍短暂过期

<a id="learn-f0808"></a>

**先读懂这一步**　[ISR](../../learn/isr.md)

<details>
<summary>先修回顾与原始资料 · ISR</summary>

**ISR（Incremental Static Regeneration，增量静态再生成）**　增量静态再生成允许已缓存的页面在上线后按规则重新生成，减少每次内容变化都重建整个站点的开销。

[nextjs.org](https://nextjs.org/docs/app/guides/incremental-static-regeneration)　·　[独立练习](#try-f0808)

</details>

**[app/deals/page.jsx](app/deals/page.jsx)**

```jsx
export const revalidate=5;
export default function Deals(){
  return <><h1>A · 促销价 18 元</h1><time>{new Date().toISOString()}</time></>;
}
```

打开 `/deals`，记录时间 A。等至少 6 秒再请求，随后间隔一秒再查两次。失效后的请求可以先取得旧版本并触发后台再生成，成功后后续请求得到 B。若构建已经过去很久，首个访问就可能触发更新。这里的 5 秒是允许重新验证的间隔，不保证定点每 5 秒更新。更新失败还可能继续提供旧结果。不要把用户私有页面放进共享缓存，纯静态文件托管也无法单独执行这段运行时逻辑。

## API 路由独立返回数据

<a id="learn-f0809"></a>

**先读懂这一步**　[API 路由](../../learn/api-routes.md)

<details>
<summary>先修回顾与原始资料 · API 路由</summary>

**API 路由（API Routes）**　API 路由把特定路径和 HTTP 方法映射到服务端处理函数，可在同一工程内提供数据响应。处理函数负责校验请求、授权和返回结果。

[nextjs.org · 1](https://nextjs.org/docs/pages/building-your-application/routing/api-routes)　·　[nextjs.org · 2](https://nextjs.org/docs/app/getting-started/route-handlers)　·　[独立练习](#try-f0809)

</details>

**[app/api/stock/route.js](app/api/stock/route.js)**

```js
export async function GET(request){
  if(new URL(request.url).searchParams.get('sku')!=='A'){
    return Response.json({error:'unknown sku'},{status:404});
  }
  return Response.json({sku:'A',left:6},{headers:{'Cache-Control':'no-store'}});
}
```

```sh
curl -i "http://127.0.0.1:8371/api/stock?sku=A"
curl -i "http://127.0.0.1:8371/api/stock?sku=B"
```

Windows PowerShell 可用 `curl.exe`。A 返回 200 与 left 6，B 返回 404 和 JSON 错误。Route Handler 用 HTTP 方法命名导出，输入是请求对象，输出是 Response。不要在同一段路径同时定义 page 和 route。服务器组件需要同一数据时，抽出共享查询函数，通常无需绕一圈请求自己的 HTTP 接口。

## 独立练习

补一个动态报价页面，按请求查询 sku，只对 A 显示「库存 6」，缺失参数提示选择，未知值显示未找到。最终价格由服务端确定。如何判断是否误用了缓存？

<details>
<summary>参考实现思路</summary>

在 `app/quote/page.jsx` 的 async 页面中解包 `const {sku}=await searchParams`，对缺失、数组或未知值分支处理。共享查询函数只返回必要字段。未知商品可调用 next/navigation 中的 notFound。按 A、B、无参数、A 的顺序直接请求，检查内容不会残留，再检查响应缓存头与上游读取。用普通窗口验证按钮，用关闭脚本的窗口验证正文。若报价因人而异，还要验证会话隔离。

</details>

[服务端与客户端组件](https://nextjs.org/docs/app/getting-started/server-and-client-components) · [connection](https://nextjs.org/docs/app/api-reference/functions/connection) · [ISR 与生产验证](https://nextjs.org/docs/app/guides/incremental-static-regeneration) · [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0801"></a>

### 元框架（Meta-Framework）

把同一商品拆成列表、库存页、交互按钮和数据接口。哪些职责交给元框架，哪些仍需要自己约定？

<details>
<summary>核对做法与结果</summary>

框架提供文件路由、构建、服务端执行与客户端接管机制。业务自己决定公开范围、数据新鲜度、权限和失败行为。给四个部分分别写出运行地点与更新条件。

[回看讲解](#learn-f0801)

</details>

<a id="try-f0802"></a>

### Next.js（React）

用 App Router 新增 /quote，读取查询中的 sku，展示结果并保留一个可点击的子组件。

<details>
<summary>核对做法与结果</summary>

新增 app/quote/page.jsx，按本章版本 await searchParams。把交互放进带 use client 指令的叶子组件。比较直接访问的原始 HTML 与加载脚本后的点击行为。

[回看讲解](#learn-f0802)

</details>

<a id="try-f0804"></a>

### 混合渲染模式（Hybrid Rendering）

商品说明一天变一次，促销约五秒可更新，个性化库存查询不能给其他用户复用。请分配渲染策略。

<details>
<summary>核对做法与结果</summary>

目录可按构建生成，促销用可再验证页面，库存使用请求时计算或鉴权数据接口，并限制缓存。画出缓存所在层。页面构建方式不会替你完成身份检查。

[回看讲解](#learn-f0804)

</details>

<a id="try-f0807"></a>

### SSG（Static Site Generation，静态站点生成）

记录目录页中的生成时间。重启服务一次、重新 build 一次，哪一步应更新它？

<details>
<summary>核对做法与结果</summary>

使用同一构建结果启动服务，静态时间在多次请求和重启后应一致。重新构建会生成新内容。页面包含可点击的客户端组件仍可在构建时生成初始 HTML。

[回看讲解](#learn-f0807)

</details>

<a id="try-f0806"></a>

### SSR（Server-Side Rendering，服务端渲染）

对生产服务的 /live 间隔一秒请求两次，页面显示的库存相同时怎样证明生成时机？

<details>
<summary>核对做法与结果</summary>

比较原始响应中的 time 值，核对 await connection() 之后读取的服务器时间。固定的库存数字本身不能证明是否重新渲染，还要排除上游缓存返回旧页面。

[回看讲解](#learn-f0806)

</details>

<a id="try-f0808"></a>

### ISR（Incremental Static Regeneration，增量静态再生成）

访问 /deals 后等待超过 revalidate=5 的窗口，再连续读取几次。为什么第一条仍可能是旧时间？

<details>
<summary>核对做法与结果</summary>

记录首次、过期后首次和稍后请求的 time。过期使内容可重新生成，后续请求可以触发后台更新。不能把五秒理解为严格定时刷新或新数据必达的上限。

[回看讲解](#learn-f0808)

</details>

<a id="try-f0809"></a>

### API 路由（API Routes）

为 /api/stock 写三条契约检查，覆盖 sku=A、未知编号和缺省参数。

<details>
<summary>核对做法与结果</summary>

检查 HTTP 状态、JSON 字段和缓存策略。A 返回 200、left 为 6 且 no-store，未知与缺省在本例都返回 404。确认访问的是 route.js 处理的接口而非页面组件。

[回看讲解](#learn-f0809)

</details>

---

[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-nuxt/README.md)
