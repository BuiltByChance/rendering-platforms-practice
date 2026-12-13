# API 路由怎么让同一站点既会返回网页，也会返回数据

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-next/README.md)　·　[独立练习](../practice/01-next/README.md#try-f0809)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[Promise、then、await 和错误处理](basics/async.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[元框架](meta-frameworks.md)　·　[HTTP](https://github.com/BuiltByChance/web-protocols-review/blob/main/learn/http.md)　·　[JSON](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/json.md)

读者打开 `/books` 想看界面。程序想知道 A 还有多少本，更适合收到 `{"sku":"A","left":6}`。把不同的 HTTP 请求交给对应函数处理，再返回机器容易读的数据，就是这里说的 API 路由。

Next.js 有两套常见目录约定。Pages Router 的旧例子经常出现 pages/api 和 req、res。这里配套的是 App Router，用 app 下的 route.js，官方称 Route Handler。先认清目录，再读方法名。

## 先向正在运行的接口要两次数据

在 `practice/01-next` 的练习副本运行 `npm install`、`npm run dev`。用 Node.js 24。另开终端，Windows PowerShell 中使用下面两行。macOS 或 Linux 通常把 curl.exe 改成 curl。也可以把网址直接放到浏览器地址栏，但要在 Network 里看状态码。

```powershell
curl.exe -i "http://127.0.0.1:8371/api/stock?sku=A"
curl.exe -i "http://127.0.0.1:8371/api/stock?sku=B"
```

-i 表示连响应头一起显示，便于同时看状态和正文。GET 是取数据。两次方法和路径相同，变化的只有查询参数 sku。A 是可识别的商品，返回 200 和库存 6。B 返回 404 和错误说明。页面没有写一个红色大标题告诉你 404，HTTP 响应本身已经表达了结果。

## 对着函数走一次

打开 `app/api/stock/route.js`。下面是将里面的条件拆开后的等价写法。可以在副本里用它替换原文件。

```js
export async function GET(request) {
  const url = new URL(request.url);
  const sku = url.searchParams.get('sku');

  if (sku !== 'A') {
    return Response.json(
      { error: 'unknown sku' },
      { status: 404 }
    );
  }

  return Response.json(
    { sku: 'A', left: 6 },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
```

`export` 将函数交给框架发现。GET 是约定的请求方法名。request 是框架在请求来到时交进来的对象，里面有 url 等信息。`new URL(…)` 把长地址拆成可读取的各部分。`searchParams.get('sku')` 按名字读取第一个值，缺少时得到 null。

`!==` 判断是否严格不相等。收到 B 时进入 if。`Response.json` 第一个参数决定 JSON 正文，第二个参数用来说明状态、头字段等。`return` 立刻交回这个响应，后面的库存分支不会再运行。

A 走到第二处 return，未另指定状态时这里使用成功状态 200。`'Cache-Control'` 带连字符，作为对象键用引号包起来。no-store 要求缓存不要存储这次响应。它不会改变数据源本身，本例的 6 仍然来自程序中写的示例值。

## 让另一个程序读懂失败

把下面内容放在同一工程目录的 `stock-client.mjs`。保持本地服务开启，另开终端执行 `node stock-client.mjs`。

```js
for (const suffix of ['?sku=A', '?sku=B', '']) {
  const r = await fetch('http://127.0.0.1:8371/api/stock' + suffix);
  const data = await r.json();
  if (r.ok) {
    console.log(r.status, '库存', data.left);
  } else {
    console.log(r.status, '原因', data.error);
  }
}
```

最后一个空字符串让地址没有参数。原规则把缺参数也归到未知商品，依次应为 `200 库存 6`、`404 原因 unknown sku`、`404 原因 unknown sku`。网络连接建立成功和业务请求成功是两个判断。fetch 收到 404 响应仍可以交出响应对象，`r.ok` 按状态范围判断是否成功。解析失败或根本连不上还要另外处理异常。

<details>
<summary>独立修改　没有提供编号时返回 400，提供了但找不到才返回 404，在哪里插入判断？</summary>

在读取 sku 之后、检查是不是 A 之前加入下面一段。

```js
if (sku === null || sku === '') {
  return Response.json({ error: 'sku required' }, { status: 400 });
}
```

`||` 表示两个条件中至少一个成立。重新执行客户端，三行状态应为 200、404、400。再试 `?sku=`，空值也会收到 400。若业务要求禁止重复的 sku 参数，可另用 getAll 检查个数。不要在同一路径同时放 page 与 route 去处理同一个入口。

</details>

## 换个情况，自己判断

同一站点的 /books 展示给用户看，/api/books 供脚本获取数据。后者状态为 200，正文却是首页 HTML。优先查什么？

- **A**　给页面再加一个显示“接口”的标题
- **B**　把 HTML 当作 JSON 反复解析直到成功
- **C**　请求是否匹配到数据路由，是否被页面回退规则接住

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 分别看实际路径、响应媒体类型和正文开头，可以判断由谁生成了答复。

**如果你选了 A**　页面文字不改变服务对 /api/books 的匹配结果。

**如果你选了 B**　格式不同不会因重复解析而改变。应该拿到约定的响应。

</details>

---

**继续动手**　[Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成](../practice/01-next/README.md)　·　[独立完成一道变式](../practice/01-next/README.md#try-f0809)

**原始资料**　[nextjs.org · 1](https://nextjs.org/docs/pages/building-your-application/routing/api-routes)　·　[nextjs.org · 2](https://nextjs.org/docs/app/getting-started/route-handlers)

[← ISR](isr.md)　·　[专题目录](README.md)　·　[Nuxt.js →](nuxt.md)
