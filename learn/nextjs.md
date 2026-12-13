# Next.js 怎样把一张商品页分给服务器和浏览器

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-next/README.md)　·　[独立练习](../practice/01-next/README.md#try-f0802)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[元框架](meta-frameworks.md)　·　[React](https://github.com/BuiltByChance/ui-frameworks-practice/blob/main/learn/react.md)

假设打开 `/books` 时要看见「装订手册，还有 6 本」，随后点按钮可以选择两本。书名和库存先由站点准备，按钮需要记住这位读者的点击。两部分在同一个屏幕上，不必在同一个地方执行全部代码。

Next.js 用 React 组件组织界面，另外约定地址对应哪些文件、哪些模块会送到浏览器、什么时候产生页面。本篇使用配套项目的 Next.js 16 App Router。先做一个新地址，再从请求中找证据。

## 创建一张能直接刷新的页面

复制 `practice/01-next`。用 Node.js 24 在副本里执行 `npm install`。打开目录会看到一个 app 文件夹。保留现有的 layout.jsx 和其他页面，新建两份文件。

```text
app/
  layout.jsx
  page.jsx
  books/
    page.jsx
    picker.jsx
```

先写 `app/books/picker.jsx`。这是选择数量的部件。

```jsx
'use client';

import { useState } from 'react';

export default function Picker({ limit }) {
  const [n, setN] = useState(0);
  return (
    <button disabled={n >= limit} onClick={() => setN(old => old + 1)}>
      已选 {n} 本
    </button>
  );
}
```

再写 `app/books/page.jsx`。

```jsx
import Picker from './picker';

export default function Books() {
  const book = { name: '装订手册', left: 6 };
  const limit = Math.min(book.left, 2);
  return (
    <section>
      <h1>{book.name}</h1>
      <p>还有 {book.left} 本</p>
      <Picker limit={limit} />
    </section>
  );
}
```

在含有 package.json 的目录运行 `npm run dev`，直接打开 `http://127.0.0.1:8371/books`，点击按钮两次。应看到 0、1、2，最后按钮禁用。刷新后回到 0。结束开发服务用 Ctrl+C。

## 第一遍只读路径和输入

路径中的 books 取自目录名。page.jsx 表示这层的页面入口。额外的 picker.jsx 是本地组件，访问 `/books/picker` 不会自动得到它。`import Picker from './picker'` 从同一目录的文件接收默认导出。这里由框架的构建工具解析扩展名。

`const book = { … }` 暂时用一个普通对象代替查询结果。left 是库存 6。每人最多选 2，`Math.min(6, 2)` 取较小的结果 2。`<Picker limit={limit} />` 中，左边的 limit 是给子组件的输入名称，右边花括号里读取当前计算好的变量。可以把它想成把 `{ limit: 2 }` 交给 Picker。

`function Picker({ limit })` 用参数解构直接取出 2。`useState(0)` 在这一次组件实例中保存数量，右边 setN 用来请求下一次更新。`old => old + 1` 收到上一次的数量。`disabled={n >= limit}` 在新数量为 2 时成立，浏览器不再允许直接点击。

## 第二遍只读谁在哪儿工作

App Router 中此处的布局和页面默认是服务端组件。Books 计算上限，得到要显示的结构，Picker 顶部的 `'use client'` 标记客户端组件的入口。按钮需要保存交互状态，并在浏览器中登记点击处理。跨过这条边界的输入应能由 React 序列化，也就是能编码成可以传递到另一端的数据。本例只传了数字 2。别把数据库连接、私密配置或依赖服务端环境的普通函数作为按钮输入。

第一次直接访问时，Next.js 可以为客户端组件也准备一份用于首屏显示的 HTML。浏览器拿到初始内容，随后加载相应脚本，把交互行为接到已呈现的界面上。这一步常叫水合，英文 hydration。看见一个按钮和按钮能响应点击，是可以分开的两个观察结果。

## 用三个实验划清边界

1. 在浏览器开发者工具的 Network 里刷新，选中最初 Document 的 Response。搜索「装订手册」，再找 button。HTML 中可能有分隔文字的注释，因此不要只按一整句连续文字搜索。
2. 在允许关闭 JavaScript 的测试窗口中关闭脚本，直接重新加载 `/books`。应仍能读到标题、库存和初始按钮。此时点击没有让文字变成 1。恢复脚本并刷新才有交互。
3. 把 book.left 改成 1。重新加载，第一次点击就应该禁用。设成 0 时初次看到的按钮即不可用。若只把 p 里的说明文字改成 1，实际 limit 仍为 2，说明界面需要共享同一份库存来源。

父级 app/layout.jsx 中的 `{children}` 是给当前页面预留的位置。为什么每页上方都有同样的导航？根布局把导航放在这个位置的外面。改变页面内容时，那一部分由布局统一提供。

## 分开问「哪边执行」与「什么时候执行」

这里 Books 可以在部署前的构建阶段完成，因为例子里的数据是固定的。把组件归为服务端组件，不能据此推出每次请求都会重新读取库存。停止开发服务，执行 `npm run build` 和 `npm start`。在配套的 `/`、`/live`、`/deals` 观察不同时间，接下来的 SSG、SSR 和 ISR 分别拆开讲。

本例的按钮只保存本机选择，既没真正占用书，也没有向后端申请。真实借阅要由服务端在确认时重新检查库存和额度。把按钮改成灰色只是一种用户反馈。

<details>
<summary>动手扩展　增加「清空」，需要把整个 Books 文件都改成客户端组件吗？</summary>

只改 picker.jsx。将 return 里的按钮放进一个 div，再并列加上 `<button disabled={n === 0} onClick={() => setN(0)}>清空</button>`。两个按钮都读取同一份 n。验证初次不能清空、选满后能清空、清空后又能选择。商品数据仍然由父级准备。

</details>

[文件路由和共享布局](https://nextjs.org/docs/app/getting-started/layouts-and-pages)　·　[客户端边界](https://nextjs.org/docs/app/api-reference/directives/use-client)

## 换个情况，自己判断

Next.js App Router 的页面既要在服务器读取商品资料，又要让用户通过按钮用 useState 选数量。怎样安排客户端边界？

- **A**　在服务端组件里直接给浏览器按钮挂本地点击函数
- **B**　把数据库访问凭据一起传给客户端组件再查书
- **C**　让服务端负责读取数据，交互选择器单独做成客户端组件

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 客户端入口声明后可用状态和事件。把能序列化的必要数据传下去，其他服务端工作可保留。

**如果你选了 A**　浏览器事件需要客户端执行环境。普通服务端组件不能直接把任意函数当事件传过去。

**如果你选了 B**　页面所需的是商品数据，服务凭据应留在受控的服务端。

</details>

---

**继续动手**　[Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成](../practice/01-next/README.md)　·　[独立完成一道变式](../practice/01-next/README.md#try-f0802)

**原始资料**　[nextjs.org](https://nextjs.org/docs/app/getting-started/server-and-client-components)

[← CSR](csr.md)　·　[专题目录](README.md)　·　[SSG →](ssg.md)
