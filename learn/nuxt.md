# Nuxt.js 里一个 Vue 页面怎样在服务器取一次数据，点击再取一次

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-nuxt/README.md)　·　[独立练习](../practice/02-nuxt/README.md#try-f0803)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[Promise、then、await 和错误处理](basics/async.md)

**需要时回看**　[Vue.js](https://github.com/BuiltByChance/ui-frameworks-practice/blob/main/learn/vue.md)　·　[元框架](meta-frameworks.md)　·　[HTTP](https://github.com/BuiltByChance/web-protocols-review/blob/main/learn/http.md)

要给商品 A 显示库存。读者一打开页面就应看到「可售 6 本」，不用等浏览器另外发一次相同的查询。点「再查一次」时才应该发出新请求。还希望把查库存这个功能单独留给其他页面使用。

Nuxt 是基于 Vue 的应用框架。它约定什么目录下是页面、什么目录下是服务器接口，并能协调页面最初在哪一边运行、数据怎样跟着页面交给浏览器。本例按配套的 Nuxt 4 目录组织。

## 先看已经能工作的项目

在 `practice/02-nuxt` 副本里用 Node.js 24 执行 `npm install`，然后 `npm run dev`，打开 `http://127.0.0.1:8372/`。先点「重新查库存」看时间变化。接下来保留原文件，自己给这个站增加一页报价。

```text
app/
  app.vue
  pages/
    index.vue
    quote.vue         自己新建
server/
  api/
    price.get.ts      自己新建
nuxt.config.ts
```

app/app.vue 中的 `<NuxtPage />` 是留给当前页面的位置。`app/pages/index.vue` 对应首页，quote.vue 对应 `/quote`。页面与接口是两种入口。server/api 下的文件处理请求，本身不会生成一个有按钮的页面。

## 第一步，先让接口能独立回答

在 `server/api/price.get.ts` 写入下面内容。ts 表示这份文件用 TypeScript。这里的 defineEventHandler、getQuery 等由项目的服务端工具自动提供。

```ts
export default defineEventHandler((event) => {
  const sku = getQuery(event).sku;
  if (sku !== 'A') {
    throw createError({ statusCode: 404, statusMessage: 'Unknown SKU' });
  }
  return { sku: 'A', cents: 1250, at: new Date().toISOString() };
});
```

文件名中的 price 决定路径末尾，.get 限定请求方法，.ts 是源文件后缀。直接打开 `http://127.0.0.1:8372/api/price?sku=A`。你应看到 sku、cents 和 at 三项。把 A 换成 B，检查网络面板中的 404。先把这两次请求弄清楚，再做页面。

`defineEventHandler` 接收一段处理函数。`(event) => { … }` 在每次请求到来时拿到包含请求信息的 event。getQuery 读出问号后面的参数，点号选出 sku。`!==` 是严格不等。遇到未知编号时 `throw` 中止这条正常路径，交给框架返回错误响应。正常返回的对象会被转换成 JSON。cents 是分，1250 分对应 12.50 元。at 用统一时间标出这次处理。

## 第二步，把数据放进页面

在 `app/pages/quote.vue` 写入下面内容，访问 `http://127.0.0.1:8372/quote`。

```vue
<script setup>
const sku = ref('A');
const { data, error, status, refresh } = await useFetch('/api/price', {
  query: { sku }
});
</script>

<template>
  <main>
    <h1>查单价</h1>
    <button @click="sku = 'A'">查 A</button>
    <button @click="sku = 'B'">查 B</button>
    <button :disabled="status === 'pending'" @click="refresh()">再查一次</button>
    <p v-if="status === 'pending'">正在查询</p>
    <p v-else-if="error">没有这件商品，请改查 A</p>
    <p v-else-if="data">
      {{ data.sku }} 的价格为 {{ (data.cents / 100).toFixed(2) }} 元
      <time>{{ data.at }}</time>
    </p>
  </main>
</template>
```

`ref('A')` 创建一份可跟踪的编号数据，初始是 A。Nuxt 自动导入这里用到的 ref 和 useFetch。`query: { sku }` 相当于 `query: { sku: sku }`，把变量的名字也用作参数的名字。把 ref 保留在选项里，编号发生变化时 useFetch 能按新值再次取数。初始请求用 A。

`await useFetch(…)` 让页面准备初始数据。左侧 `{ data, error, status, refresh }` 从返回对象中取出四个名字。下面列表解释每个名字在什么位置用。

| 名字 | 负责什么 | 页面怎么使用 |
| --- | --- | --- |
| data | 成功时拿到的内容 | 除以 100 换成元，用 toFixed(2) 保留两位小数作为展示文字 |
| error | 请求失败的信息 | 失败时显示能让读者恢复的提示 |
| status | 当前请求进行到哪一步 | 等于 pending 时提示等待并阻止重复刷新 |
| refresh | 主动再请求的函数 | 同样还是 A 时，也可以强制再取一次 |

模板中 `@click` 登记点击动作。`v-if`、`v-else-if` 按顺序判断，先展示等待，再看有无错误，最后才读 data。可以避免没有数据时直接访问内部属性。模板会读出顶层引用的值。在脚本里手动读 sku 的内容则用 `sku.value`。

## 第三步，验证「先在服务端拿到，后来在浏览器重查」

开发期间可以直接调试。为了清楚地看生产行为，先用 Ctrl+C 停止开发服务，运行 `npm run build`、`npm start`。用完整网址重新打开 quote，别从站内链接跳入。按下面的顺序看。

1. Network 中选择第一次返回的 Document，在 Response 搜索「查单价」和「12.50」。它们已经存在，因为初次页面可以在服务端执行取数逻辑。
2. 浏览器的 Fetch/XHR 里通常不用再发一个同样的初始 price 请求。服务端已经取得的数据会随页面负载传给客户端，Vue 接到现成的内容并启用交互，这叫水合。浏览器看不到服务端内部调用的网络明细。
3. 记录 at，等一秒点「再查一次」。这次是浏览器发起查询，at 更新。点「查 B」，看到错误提示，再查 A 能恢复。如果一开始就点「查 A」，值本来就是 A，不能仅凭这一动作判断重查是否工作。
4. 对照原项目的 `/desk` 与 `/help`。在 nuxt.config.ts 中前者使用 `ssr: false`，正文由浏览器补齐。后者使用 `prerender: true`，能在构建产物中找到预先生成的文档。

真实业务中 404、网络断开和服务异常需要不同的错误提示。小例子只特意制造了未知商品。进一步练习可以按 error 中的状态区分「没有商品」和「暂时无法查价」。

<details>
<summary>排查　为什么刚打开页面就多出一次查询？试从哪两处找原因？</summary>

先在服务端渲染的页面检查是否在 useFetch 之外又在挂载时无条件调用 refresh。再确认初次到达方式和路由配置。纯客户端页面需要浏览器自己取数据，从另一个页面导航进入也和直接请求整份 HTML 的过程不同。先把操作固定为直接打开 /quote，再计数，避免比较不同的加载路径。

</details>

[页面目录](https://nuxt.com/docs/4.x/directory-structure/app/pages)　·　[服务端目录](https://nuxt.com/docs/4.x/directory-structure/server)　·　[数据获取与复用](https://nuxt.com/docs/4.x/getting-started/data-fetching)　·　[渲染方式](https://nuxt.com/docs/4.x/guide/concepts/rendering)

## 换个情况，自己判断

Nuxt 页面首次请求时已经用 useFetch 在服务端取得库存，浏览器接手时没有再发同样的请求。数据为什么还在？

- **A**　框架可把已取得的数据随初始页面负载交给客户端复用
- **B**　只要第一次不重复查询，以后就永远不能查
- **C**　浏览器自动访问了服务器内存中的那个 JavaScript 对象

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 这避免了接管时不必要的重复请求。用户之后主动刷新数据仍可触发新的读取。

**如果你选了 B**　首次复用和后续主动请求可以同时存在，刷新动作有独立触发时机。

**如果你选了 C**　服务端和浏览器是不同运行空间，必须通过可传输的内容交换数据。

</details>

---

**继续动手**　[Nuxt 把服务端页面、纯客户端工作台和静态帮助放在一起](../practice/02-nuxt/README.md)　·　[独立完成一道变式](../practice/02-nuxt/README.md#try-f0803)

**原始资料**　[nuxt.com](https://nuxt.com/docs/4.x/getting-started/introduction)

[← API 路由](api-routes.md)　·　[专题目录](README.md)　·　[混合渲染模式 →](hybrid-rendering.md)
