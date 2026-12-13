# CSR 客户端渲染为什么收到 200 仍然可能是空白页

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-nuxt/README.md)　·　[独立练习](../practice/02-nuxt/README.md#try-f0805)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)

[先猜结果，再一步步核对](walk.md#walk-csr)

**需要时回看**　[HTML](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/html.md)　·　[JavaScript](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/javascript.md)　·　[DOM](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/dom.md)

打开一个网站，浏览器的网络面板显示文档请求已经成功，页面却只有一句「正在准备」。几秒后才出现内容。服务器是不是已经把整页都传过来了？要回答这个问题，先把**收到文字形式的 HTML**和**浏览器现在显示的节点**分开观察。

CSR 是 Client-Side Rendering。客户端在这个例子中就是浏览器。它先拿到一个容器和脚本，再执行 JavaScript 生成主要内容。下面把页面和程序拆成两个文件，亲自切断一次依赖。

## 从两个很小的文件开始

新建一个练习文件夹。index.html 写入下面内容。

```html
<!doctype html>
<meta charset="utf-8">
<title>我的书架</title>
<main id="app">正在准备书架</main>
<noscript>本页需要启用 JavaScript 才能显示清单。</noscript>
<script type="module" src="./app.js"></script>
```

app.js 放在同一层，写以下内容。

```js
const app = document.querySelector('#app');
const title = document.createElement('h1');
const button = document.createElement('button');
let count = 0;

title.textContent = '本机书架';
button.textContent = '加入 0 本';
button.addEventListener('click', () => {
  count = count + 1;
  button.textContent = '加入 ' + count + ' 本';
});
app.replaceChildren(title, button);
```

在这两个文件所在的目录打开终端，用装有 Python 3 的电脑执行 `python -m http.server 8370 --bind 127.0.0.1`。这里 Python 只负责按地址返回文件。浏览器打开 `http://127.0.0.1:8370/`。点两次，按钮变成「加入 2 本」。

## 画面究竟在哪一步出现

HTML 里 main 是一个现有容器，id 是 app。`type="module"` 让浏览器用模块方式加载脚本，src 指向同目录的 app.js。noscript 提供关闭脚本时能看到的说明。第一次文档响应里没有 h1 和 button 元素。

JavaScript 先用 querySelector 找到容器，createElement 新建两个节点。接着把名字和按钮文字写进去，登记点击时调用的函数。到最后一行 `app.replaceChildren(title, button)` 才把容器原先的「正在准备书架」换成刚做出的标题和按钮。单纯创建节点不会让它自动出现在页面里。

打开开发者工具，按下面三个位置比较。

| 查看位置 | 能找到什么 |
| --- | --- |
| Network → 文档 → Response | 正在准备书架、脚本文件地址 |
| Network → app.js → Response | 造出标题、处理点击的代码 |
| Elements → main | 实际的 h1 与 button，以及点击后更新的数字 |

## 故意让脚本地址写错

把 HTML 中的 src 临时改成 `./missing.js`，保存并刷新。文档仍然可以返回 200，这个状态码表示本次文档请求成功。另一次取脚本的请求会收到 404。页面停在原来的提示。浏览器此时仍启用了脚本，所以单靠 noscript 也帮不上这次加载失败。把 src 改回来，观察同一容器再次得到内容。

如果一保存就刷新却仍读到旧的 app.js，先看文档响应是否为 304。这表示浏览器本次可以复用已有副本。这个小型静态服务按文件修改时间判断，极短时间内连续保存有可能沿用旧内容。可以在开发者工具开启「停用缓存」后重新加载，或访问 `http://127.0.0.1:8370/?case=2` 再看本次文档里的 src。注意这条查询参数只改变文档地址。

若脚本是 200 但依然没有内容，接着看控制台有没有运行错误，再看依赖的数据请求是否成功。排查时按「HTML → 脚本 → 数据 → 生成节点」逐步找最后一个成功的动作。并不需要一看到白屏就猜是网络慢。

配套 Nuxt 工程把 `/desk` 配置成 `ssr: false`，相同思路由 Vue 在浏览器完成。页面也能在收到 HTML 后才请求服务器数据。数据来自哪里与谁生成页面是两个问题。

<details>
<summary>预测　若把标题 h1 提前写进 index.html，只让脚本负责按钮，脚本丢失时会怎样？</summary>

只要标题不被别的程序移除，第一份 HTML 就能提供它。可以把固定标题放在 app 外，容器内只放等待按钮的提示。脚本失败时还看得见标题，但按钮没有被构造。把重要信息和需要互动的部分分别安排，是后面选择渲染模式的起点。

</details>

[Nuxt 的客户端与通用渲染](https://nuxt.com/docs/4.x/guide/concepts/rendering)

## 换个情况，自己判断

商品名称由 app.js 请求成功后写进页面。开发者工具的元素面板有书名，最初的文档响应只有“加载中”。怎样解释这两个结果？

- **A**　初始 HTML 里一定已有当前所见的全部内容
- **B**　浏览器收到第一份文档后，脚本又更新了页面节点
- **C**　服务器在脚本完成以后改写了已经下载的响应

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 响应面板展示当时收到的文档，元素面板则显示浏览器当前的文档树，两者观察时刻不同。

**如果你选了 A**　客户端生成的内容可能只出现在运行后的页面，题目已经给出原始响应作为对照。

**如果你选了 C**　本例在浏览器里更新节点，没有回头重写已经接收的报文。

</details>

---

**继续动手**　[Nuxt 把服务端页面、纯客户端工作台和静态帮助放在一起](../practice/02-nuxt/README.md)　·　[独立完成一道变式](../practice/02-nuxt/README.md#try-f0805)

**原始资料**　[nextjs.org](https://nextjs.org/docs/pages/building-your-application/rendering/client-side-rendering)

[← 元框架](meta-frameworks.md)　·　[专题目录](README.md)　·　[Next.js →](nextjs.md)
