# Gatsby 怎样把构建时查到的免运门槛写进网页

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/03-gatsby/README.md)　·　[独立练习](../practice/03-gatsby/README.md#try-f0902)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)

**需要时回看**　[静态站点生成器](static-generator.md)　·　[React](https://github.com/BuiltByChance/ui-frameworks-practice/blob/main/learn/react.md)　·　[GraphQL](https://github.com/BuiltByChance/api-communication-practice/blob/main/learn/graphql.md)

「满两本免运费」要在帮助首页和下单说明同时出现。如果在两个组件里各写一个 2，将来改成 3 时就会出现一页新、一页旧。希望在站点里只留一个门槛值，每一页能在生成时拿到它。

Gatsby 可以借 React 描述页面，构建过程中通过自己的数据层查询需要的数据，再输出站点文件。这个例子只使用本地配置，不需要自己架一台 GraphQL 服务器。先把文件与生成结果对应，再拆开查询语法。

## 第一次先用原工程生成

在 `practice/03-gatsby` 副本执行下列命令。项目配套使用 Gatsby 5 与 React 18。安装过程可能比一个普通小页面久，要等命令成功结束。

```sh
npm install --legacy-peer-deps
npm run build
npm run serve
```

第一条这里按示例的依赖组合采用 npm 旧式的同伴依赖处理方式。它会改变 npm 处理 peerDependencies 的方式，不能证明任意版本都适配。若看见 sharp 相关安装错误，先检查 Node 环境和原生依赖的下载记录。构建要先成功，才值得排查后续页面。

浏览器打开 `http://127.0.0.1:8373/`。看到「满 2 本免运费」，再点下单步骤。注意地址变为 /order/。点击刷新应该还能独立打开这个地址。生成结果分别在 public/index.html 和 public/order/index.html。

## 门槛是怎么取得的

打开 gatsby-config.js，里面的设置可以这样读。

```js
module.exports = {
  siteMetadata: {
    title: '书店帮助',
    minimum: 2
  }
};
```

module.exports 把一个对象提供给读取这份配置的 Node 程序。siteMetadata 是站点的说明数据，里面有标题和数字。源码中的页面要声明从这些数据里取哪几项。

```jsx
import * as React from 'react';
import { graphql, Link } from 'gatsby';

export default function Home({ data }) {
  const { title, minimum } = data.site.siteMetadata;
  return (
    <main>
      <h1>{title}</h1>
      <p>演示区满 {minimum} 本免运费</p>
      <Link to="/order/">下单步骤</Link>
    </main>
  );
}

export const query = graphql`
  query StoreHelp {
    site { siteMetadata { title minimum } }
  }
`;
```

这是 `src/pages/index.js` 的主要部分，原文件还单独设置了页面标题。先看最下面。`graphql` 后的反引号圈住查询文本。StoreHelp 是这条查询的名字。每一层花括号声明想从上一层取哪些字段。这里先取 site，再取 siteMetadata，再取 title 和 minimum。Gatsby 能从页面源码提取这段查询，在生成页面时执行。

结果按同样的层级来到 Home。`Home({ data })` 从组件输入对象里拿到 data。`data.site.siteMetadata` 连续沿两层属性找到内容。等号左边的花括号一次提取 title、minimum 这两个名字。渲染到段落里时，minimum 已经是数字 2。Link 是指向站内另一页面的组件，to 指定目标地址。

## 自己给另一张页面接上同一数据

停止服务，把 gatsby-config.js 中的 minimum 改为 3。接着把 `src/pages/order.js` 替换为下面内容。保留原首页。

```jsx
import * as React from 'react';
import { graphql, Link } from 'gatsby';

export default function Order({ data }) {
  return (
    <main>
      <h1>下单步骤</h1>
      <p>满 {data.site.siteMetadata.minimum} 本免运费</p>
      <Link to="/">返回帮助</Link>
    </main>
  );
}

export const query = graphql`
  query OrderHelp {
    site { siteMetadata { minimum } }
  }
`;
```

这次用另一个查询名 OrderHelp，且只取需要的 minimum。重新 build 和 serve。首页和下单页都应是 3。原始 HTML 里的静态文字与动态数字之间可能夹着 React 的标记。可以直接搜索「免运费」，或看浏览器里段落的 textContent。

清楚区分两件事。用 GraphQL 写了查询，并不意味着访问者必须在浏览器再次发送同一查询。关闭脚本直接访问两页，初始文字仍应存在。若一页变 3 而另一页还写 2，先查该页是否仍保留写死的数字，再检查实际运行的 public 是哪次构建。

<details>
<summary>动手改　把 minimum 改名为 threshold，为什么只改 data.site.siteMetadata.minimum 这一行无法完成？</summary>

先有配置中的字段，查询按名称明确取出它，组件再从收到的结果读取它。三处分属输入、查询、呈现。两页都要同步更新取值路径与查询，并重新构建。排查时从构建日志中找哪个查询请求了不存在的字段，再看组件是否仍读旧名字。

</details>

[Gatsby 的文件路由](https://www.gatsbyjs.com/docs/reference/routing/creating-routes/)　·　[GraphQL 数据层](https://www.gatsbyjs.com/docs/reference/graphql-data-layer/graphql-api/)

## 换个情况，自己判断

Gatsby 在构建时通过查询取得免运门槛并写入静态页面。数据源从 50 改成 60，站点没有运行时查询。哪一步才会让新值进入这份交付内容？

- **A**　重新构建相关页面并发布新产物
- **B**　只改浏览器标签页名称
- **C**　让访问者在原页面等待足够久

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 构建查询只看到执行时的数据。要让访问者获得换过值的产物，还要交付相应版本。

**如果你选了 B**　标签名称不影响构建查询取到的内容。

**如果你选了 C**　没有运行时查询或重新生成步骤，等待不会把数据源中的 60 自动送进当前页面。

</details>

---

**继续动手**　[Gatsby 把页面组件和构建期查询变成静态文件](../practice/03-gatsby/README.md)　·　[独立完成一道变式](../practice/03-gatsby/README.md#try-f0902)

**原始资料**　[gatsbyjs.com](https://www.gatsbyjs.com/docs/conceptual/rendering-options/)

[← 静态站点生成器](static-generator.md)　·　[专题目录](README.md)　·　[Hugo →](hugo.md)
