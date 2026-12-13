# SSR 服务端渲染为什么要等这次请求到来

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-next/README.md)　·　[独立练习](../practice/01-next/README.md#try-f0806)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)　·　[Promise、then、await 和错误处理](basics/async.md)

**需要时回看**　[Next.js](nextjs.md)　·　[SSG](ssg.md)

库存页上要标明「本次查询时间」。若上午 9 点预先生成一份，11 点来看的读者仍读到 9 点，那就无法表达这次查询发生的时刻。希望先等读者提出要求，再让服务程序生成页面内容，最后把带正文的 HTML 交给浏览器。

SSR 即 Server-Side Rendering。在与 SSG 对照的这次实验里，我们关心的是**收到请求后在服务器生成 HTML**。实际工程还可能把结果分段发送，或让部分数据留在缓存中。先证明哪一段程序真的在每次请求到来时运行。

## 用两次文档响应做证据

在 `practice/01-next` 的练习副本打开 `app/live/page.jsx`。下面将相同逻辑拆成几行，可以直接替换该文件。项目使用 Node.js 24 与 Next.js 16。

```jsx
import { connection } from 'next/server';

export default async function Live() {
  await connection();
  const at = new Date().toISOString();
  const left = 6;
  return (
    <section>
      <h1>A · 库存 {left}</h1>
      <time>{at}</time>
    </section>
  );
}
```

`import { connection }` 按名称引入框架提供的函数。开头的 async 表示函数内可以使用 await 等待异步结果。这里的 `await connection()` 明确要求下方工作等真实请求到来，避免这部分提前静态计算。它是 Next.js 的 API，和程序另外连接一个数据库没有直接关系。

`new Date().toISOString()` 将运行这一行的时刻转成标准时间文本。left 刻意用固定值 6，方便把「重新执行了代码」和「读到不同库存」区分开。花括号把值插入标题和时间元素。

按顺序执行 `npm install`、`npm run build`、`npm start`。打开 `http://127.0.0.1:8371/live`。在地址栏重新打开，间隔至少一秒。浏览器的 Network 面板中点最初的文档，在 Response 搜索 time 元素。前后两次库存都是 6，时间应不同。再用同样方法打开 `/`，对照构建时生成的时间。

## 不借助浏览器也能检查

保持服务运行，在第二个终端新建 `check-live.mjs`，执行 `node check-live.mjs`。

```js
for (const path of ['/', '/live']) {
  for (let i = 0; i < 2; i = i + 1) {
    const response = await fetch('http://127.0.0.1:8371' + path);
    const html = await response.text();
    const start = html.indexOf('<time>') + '<time>'.length;
    const end = html.indexOf('</time>', start);
    console.log(path, response.status, html.slice(start, end));
    await new Promise(done => setTimeout(done, 1100));
  }
}
```

外层每次取一个路径。内层 i 从 0 开始，小于 2 就继续，每轮加 1，所以每个地址请求两次。`fetch` 发请求，`response.text()` 读回整个响应文字。indexOf 找到标签第一次出现的位置。加上开始标签本身的长度，才得到内容起点。slice 从起点取到结束标签之前。最后一行让循环等待约 1.1 秒。这里只为了看一个固定样例，真实通用 HTML 处理应使用解析器，并检查是否确实有该标签。

## 能证明什么，还不能证明什么

这四行输出里，前两条时间相同，后两条不同。它们证明这两段时间标记各自的生成方式。若把 left 换成调用另一个服务，那个服务可能自己保存了一分钟的缓存。此时最新生成的页面照样可能显示一分钟前的库存。要分别检查页面生成和数据取得的条件。

SSR 也允许后续有浏览器交互。页面先有文字，脚本加载之后再接管事件。与之相对，如果正文完全靠浏览器运行脚本才生成，就不能从第一份 HTML 里找到完整正文。比较时看 Document 响应，避免只看最终 Elements。

<details>
<summary>排查　把 new Date() 放在函数外的模块顶层，为什么每次请求都进了函数，时间仍可能一样？</summary>

模块可在同一服务进程中加载一次，多次处理请求时继续使用原先求出的变量。要标记每次处理，在请求对应的函数内部、等待实际请求后再计算。多进程或服务重启会让顶层变量重新生成，因此不要用它推断每次请求时间。

</details>

[connection 的含义](https://nextjs.org/docs/app/api-reference/functions/connection)　·　[服务端与客户端组件](https://nextjs.org/docs/app/getting-started/server-and-client-components)

## 换个情况，自己判断

商品页按每次请求在服务端生成且未缓存。在服务器查询书名之前人为让它多等半秒，再返回完整 HTML。最直接受影响的是哪一步？

- **A**　昨天构建其他页面用的时间
- **B**　浏览器必然要再请求一次同样的书名才会显示
- **C**　等待该请求生成含书名的文档

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 这段取数发生在请求来到以后、返回所需正文以前，等待进入了本次服务端生成过程。

**如果你选了 A**　过去的构建已经结束，按请求执行的查询不能改变过去的耗时。

**如果你选了 B**　服务端已经把书名写进返回的 HTML，页面并不必然需要重复查询。

</details>

---

**继续动手**　[Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成](../practice/01-next/README.md)　·　[独立完成一道变式](../practice/01-next/README.md#try-f0806)

**原始资料**　[nextjs.org](https://nextjs.org/docs/pages/building-your-application/rendering/server-side-rendering)

[← SSG](ssg.md)　·　[专题目录](README.md)　·　[ISR →](isr.md)
