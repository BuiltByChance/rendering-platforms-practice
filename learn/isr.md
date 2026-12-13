# ISR 增量静态再生成的五秒，为什么等完还会看到旧价格

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-next/README.md)　·　[独立练习](../practice/01-next/README.md#try-f0808)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)

**需要时回看**　[Next.js](nextjs.md)　·　[SSG](ssg.md)　·　[SSR](ssr.md)

促销页有很多人看，允许短暂使用上一次成功生成的内容。我们希望已经做好的页面能被重复使用，过一段时间又有机会生成新版。每改一个促销条目，都重做整座站点会越来越慢。ISR 允许某些静态结果在服务运行时逐步被新的结果替换。

先做一个预测。配置 5 秒重新验证，第 6 秒去打开页面，看到的一定是第 5 秒生成的新内容吗？本章用真实请求观察这段过程。

## 给每一版留下标记

在仓库 `practice/01-next` 的副本打开 `app/deals/page.jsx`。以下是同一示例的展开写法。

```jsx
export const revalidate = 5;

export default function Deals() {
  const made = new Date().toISOString();
  return (
    <section>
      <h1>A · 促销价 18 元</h1>
      <time>{made}</time>
    </section>
  );
}
```

`export const revalidate = 5` 让 Next.js 能读到这个路由段的配置。revalidate 是约定的名字，右边是以秒为单位的数字。下面默认导出的函数决定生成什么内容。时间写在页面生成过程中，能标明是哪一次计算的结果。此处价格故意固定，所以区分不同版本要看 time。

本例使用 Next.js 16 App Router，未开启 Cache Components，采用 Node.js 运行。用 Node.js 24 依次执行 `npm install`、`npm run build`、`npm start`。只运行开发服务无法复现这里的生产缓存行为。静态文件服务器也无法自行运行重新生成的代码。

## 用终端发五次独立请求

另开一个终端，将以下内容保存为 `observe.mjs`，执行 `node observe.mjs`。它会在有意安排的停顿后继续打印结果。

```js
const url = 'http://127.0.0.1:8371/deals';

async function sample(label) {
  const response = await fetch(url);
  const html = await response.text();
  const part = html.split('<time>')[1];
  const time = part.split('</time>')[0];
  console.log(label, response.status, time);
}

const wait = ms => new Promise(done => setTimeout(done, ms));

await sample('预热');
await wait(1500);
await sample('A');
await wait(6000);
await sample('B');
await wait(1500);
await sample('C');
await sample('D');
```

`async function sample(label)` 定义一次采样。fetch 得到响应，再读取它的文字。`split('<time>')` 按开始标签切分，`[1]` 取后半段。再按结束标签分开，`[0]` 取时间。这只适用于已知的一个 time 标签的成功响应。若标签找不到，先确保访问的是正确路由，再看状态和正文。

wait 接收毫秒数。`new Promise` 创建一个表示稍后完成的结果，setTimeout 到时调用 done，外面的 await 才会接着往下走。1500 毫秒是 1.5 秒。第一次预热，是考虑到从构建完成到你手动启动脚本可能早已超过 5 秒。

## 给常见输出写一个时间顺序

| 请求 | 一种可能看到的版本 | 此时发生什么 |
| --- | --- | --- |
| 预热 | 旧版本或刚做好的版本 | 首次访问也可能刚好遇到过期 |
| A | 版本甲 | 先记录可用的基线 |
| B | 仍是甲 | 已经超过间隔，可以先返回旧结果，同时发起后台重新生成 |
| C | 版本乙 | 假如后台已成功，新请求读到新结果 |
| D | 版本乙 | 立即再请求，可以复用这一版 |

**5 秒决定何时具备再次验证的条件。** 没有请求时，不能据此推断服务器在后台每 5 秒准时执行一次页面函数。即使有请求，生成也需要时间。重建失败时还可能继续交付上一次成功的结果。

如果 C 仍是甲，稍后再取几次，查运行日志和终端中的构建类型。先看有没有真的请求到运行中的生产服务，再检查页面的数据源是否也有缓存。不要将示意表里 C 的时间当作必须满足的延时保证。若最终提交订单必须使用真实价格，应在结算时重新检查。

<details>
<summary>自己改　把 revalidate 改成 30，不再等够 30 秒，又一直读到旧结果，是否说明修改失效？</summary>

先停止服务、重新构建、启动新产物。若刚刚得到一版新内容，接下来的 6 秒还没有达到 30 秒。将脚本中的 6000 改成 31000，再观察跨过间隔后的第一条和后续几条。记录的是请求次序和版本变化，无法由一次刷新得出更新间隔的结论。

</details>

[路由段配置的版本前提](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config)

## 换个情况，自己判断

按示例的按请求触发再生成方式，把重新验证间隔设为 5 秒。第 6 秒第一次有访问，仍看到旧版，紧接着的一次才出现新版。最可能怎样解释？

- **A**　第 6 秒看见旧版就证明永远不会更新
- **B**　每到整 5 秒一定已自动生成一份新文件
- **C**　旧版可以先被复用，同时触发后台更新

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 间隔描述何时可以重新验证。有没有请求、再生成是否成功都会影响新版可见的时刻。

**如果你选了 A**　第一次请求可能正是更新的起点，应同时观察后续响应和生成记录。

**如果你选了 B**　触发条件和后台耗时都被忽略了，不能把间隔直接当成准点完成的计划任务。

</details>

---

**继续动手**　[Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成](../practice/01-next/README.md)　·　[独立完成一道变式](../practice/01-next/README.md#try-f0808)

**原始资料**　[nextjs.org](https://nextjs.org/docs/app/guides/incremental-static-regeneration)

[← SSR](ssr.md)　·　[专题目录](README.md)　·　[API 路由 →](api-routes.md)
