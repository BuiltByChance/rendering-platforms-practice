# 01　Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成

[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-nuxt/README.md)

**验收目标**　给目录、库存与促销选择不同生成时机，拿响应正文和二次请求证明选择生效。

**实测**　Next.js 16 App Router。生产构建与本地 Node 服务，比较三条路由的时间戳、交互按钮与 API 200 / 404

<a id="learn-f0801"></a><a id="learn-f0802"></a><a id="learn-f0804"></a>

<details>
<summary>先修回顾与原始资料 · 元框架 / Next.js / 混合渲染模式</summary>

**元框架（Meta-Framework）**　元框架建立在界面库或框架之上，为路由、数据获取、页面渲染、构建与部署提供组合方案。开发者可以围绕页面组织业务。

[react.dev](https://react.dev/learn/creating-a-react-app)

**Next.js（React）**　Next.js 的 App Router 默认用服务端组件组织页面和布局。需要状态、事件和浏览器能力的部分，可通过 `'use client'` 划定客户端模块边界。

[nextjs.org](https://nextjs.org/docs/app/getting-started/server-and-client-components)

**混合渲染模式（Hybrid Rendering）**　混合渲染允许同一应用为不同路由或区域选择生成时机和缓存方式。关键条件是数据新鲜度、共享范围与交互需求。

[nuxt.com](https://nuxt.com/docs/4.x/guide/concepts/rendering)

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

<details>
<summary>先修回顾与原始资料 · SSG</summary>

**SSG（Static Site Generation，静态站点生成）**　静态站点生成把页面生成工作提前到构建阶段。构建得到的 HTML 能被重复分发，适合内容相对稳定且可公开共享的页面。

[nextjs.org](https://nextjs.org/docs/pages/building-your-application/rendering/static-site-generation)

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

<details>
<summary>先修回顾与原始资料 · SSR</summary>

**SSR（Server-Side Rendering，服务端渲染）**　服务端渲染按请求生成页面 HTML，可以结合本次请求的上下文取数。浏览器收到内容后，仍可下载脚本接管后续交互。

[nextjs.org](https://nextjs.org/docs/pages/building-your-application/rendering/server-side-rendering)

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

<details>
<summary>先修回顾与原始资料 · ISR</summary>

**ISR（Incremental Static Regeneration，增量静态再生成）**　增量静态再生成允许已缓存的页面在上线后按规则重新生成，减少每次内容变化都重建整个站点的开销。

[nextjs.org](https://nextjs.org/docs/app/guides/incremental-static-regeneration)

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

<details>
<summary>先修回顾与原始资料 · API 路由</summary>

**API 路由（API Routes）**　API 路由把特定路径和 HTTP 方法映射到服务端处理函数，可在同一工程内提供数据响应。处理函数负责校验请求、授权和返回结果。

[nextjs.org · 1](https://nextjs.org/docs/pages/building-your-application/routing/api-routes)　·　[nextjs.org · 2](https://nextjs.org/docs/app/getting-started/route-handlers)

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

---

[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-nuxt/README.md)
