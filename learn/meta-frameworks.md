# 元框架做了什么，为什么新建一个文件就能多一个网址

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-next/README.md)　·　[独立练习](../practice/01-next/README.md#try-f0801)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)

**需要时回看**　[前端框架与库](https://github.com/BuiltByChance/ui-frameworks-practice/blob/main/learn/ui-frameworks.md)　·　[HTTP](https://github.com/BuiltByChance/web-protocols-review/blob/main/learn/http.md)

已经会写一个显示书名的组件。现在要满足四件事。读者直接访问 `/books` 能看到目录。刷新后仍能找到这页。浏览器收到的第一份内容里就有书名。点「加入书单」才需要运行点击代码。只知道一块界面如何长出来，还没有决定这几件事由谁完成。

React、Vue 等提供了组织界面的方式。Next.js、Nuxt 这样的**元框架**在它们之上把页面地址和文件对应、打包、服务端执行、页面生成、接口等能力放在一起，规定哪些文件由哪个环节读取。这个称呼描述的是它在应用中的角色，各项目的具体约定会有差异。

## 先把一个网址分成几段

试着读 `http://127.0.0.1:8371/api/stock?sku=A`。http 指通信方式。127.0.0.1 是自己这台机器。8371 是本例服务接收连接的端口。斜线开始的 `/api/stock` 是路径。问号后的 sku=A 是这次请求交给它的条件。这里 SKU 代表一种可以单独管理库存的商品编号。

服务收到一个地址和请求方法，决定由哪段程序来处理，这种对应关系叫路由。文件路由是框架按工程中文件所在位置和名字来建立这份对应关系。下面是两个独立的配套项目。

| 读者请求 | Next.js 的文件 | Nuxt 的文件 |
| --- | --- | --- |
| `/` | app/page.jsx | app/pages/index.vue |
| 另一张页面 | app/live/page.jsx 对应 /live | app/pages/desk.vue 对应 /desk |
| `GET /api/stock` | app/api/stock/route.js 中的 GET | server/api/stock.get.ts |

目录中的 app、pages、server 并不会全部原样变成地址。先找出正在用哪个框架，再按它的约定读。Next.js 这里用 App Router，Nuxt 用第 4 版。

## 用一次请求找出三种产物

在 `practice/01-next` 练习副本打开终端。安装 Node.js 24 后按顺序运行。前一条结束再运行下一条，最后一条保持运行。

```sh
npm install
npm run build
npm start
```

第一条读取项目需要的包并安装。第二条执行本项目脚本，编译程序并预先生成适合提前完成的页面，生成目录是 .next。第三条启动能处理请求的服务。浏览器打开 `http://127.0.0.1:8371/`。

1. 在浏览器的开发者工具进入 Network，刷新，选择类型为 Document 的第一份文档，打开 Response。搜索「装订手册」。可以看到服务给浏览器的 HTML 中已经包含标题。
2. 再点两次「加入书单」，页面文字变成 2。这个变化发生在浏览器中。重新查看刚才那份 Response，它没有因为这两次点击而被改写。Elements 面板显示当前页面的节点，才会反映本次操作。
3. 在另一标签页打开 `http://127.0.0.1:8371/api/stock?sku=A`。现在看到的是带 sku 和 left 的 JSON 数据，没有导航和按钮。一个站点可以既有供人看的页面，也有为程序准备的数据接口。

## 想验证路由真是按文件组织的吗

按 Ctrl+C 停止本机服务。在项目 app 文件夹下新建一个 shelf 文件夹，里面新建 `page.jsx`。先只写这个函数。

```jsx
export default function Shelf() {
  return <h1>今天的书架</h1>;
}
```

export default 让这份模块提供一个默认导出。function Shelf 定义组件。return 交回标题。这里 JSX 会由项目工具处理。执行 `npm run dev` 打开开发服务，再访问 `http://127.0.0.1:8371/shelf`。页面除了自己的标题，还能看到来自共享布局的导航。没有手写一条「如果路径等于 shelf」的判断。

若只重启原来的生产服务，尚未重新 build，看到的仍可能是旧产物。先分清开发服务现场处理源文件，生产服务运行上一次构建的结果。完成后停止开发服务，需要时重新构建再运行生产版。

<details>
<summary>迁移题　把 shelf/page.jsx 改名为 shelf/card.jsx，另一个同事仍想从 /shelf 打开页面，怎么办？</summary>

在本例的路由约定下，card.jsx 可以作为普通组件文件，但缺少对应 page 入口。保留或新建 shelf/page.jsx，由它导入 Card 并返回 `<Card />`。文件名决定路由入口，内部的组件名本身不会自动增加网址。

</details>

[Next.js 页面与布局](https://nextjs.org/docs/app/getting-started/layouts-and-pages)　·　[Nuxt 页面目录](https://nuxt.com/docs/4.x/directory-structure/app/pages)

## 换个情况，自己判断

书店已有一份能显示书名的组件。把它放进框架规定的 pages 目录，才出现 /books 这个页面。谁决定了地址与文件怎么对应？

- **A**　HTML 的标题标签
- **B**　元框架的文件路由约定
- **C**　浏览器按组件函数名猜测地址

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 组件描述一块界面，元框架可以扫描约定位置，把文件组织成对外路由并安排加载。

**如果你选了 A**　标题能说明当前页面名称，不能凭自己增加外部可访问路径。

**如果你选了 C**　浏览器只知道实际请求的 URL，不知道开发项目的目录规则。

</details>

---

**继续动手**　[Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成](../practice/01-next/README.md)　·　[独立完成一道变式](../practice/01-next/README.md#try-f0801)

**原始资料**　[react.dev](https://react.dev/learn/creating-a-react-app)

[专题目录](README.md)　·　[CSR →](csr.md)
