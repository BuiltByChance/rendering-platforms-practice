# 03　Gatsby 把页面组件和构建期查询变成静态文件

[← 上一章](../02-nuxt/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-03)　·　[下一章 →](../04-hugo/README.md)

**验收目标**　从站点配置取免运费门槛，生成独立页面，证明浏览器无需再访问 GraphQL 服务。

**实测**　Gatsby 5、React 18。构建两条文件路由，核对初始 HTML、静态链接与浏览器往返

<details>
<summary>本章文件 · 4 份</summary>

- [gatsby-config.js](gatsby-config.js)
- [package.json](package.json)
- [src/pages/index.js](src/pages/index.js)
- [src/pages/order.js](src/pages/order.js)

</details>

<a id="learn-f0901"></a><a id="learn-f0902"></a>

**先读懂这一步**　[静态站点生成器](../../learn/static-generator.md)　·　[Gatsby](../../learn/gatsby.md)

<details>
<summary>先修回顾与原始资料 · 静态站点生成器 / Gatsby</summary>

**静态站点生成器（Static Site Generator）**　静态站点生成器在构建时读取内容和模板，产出可由文件服务器分发的 HTML 与其他资源。SSG 描述生成策略，生成器负责实现它。

[jekyllrb.com](https://jekyllrb.com/docs/)　·　[独立练习](#try-f0901)

**Gatsby**　Gatsby 基于 React，默认可在构建期预渲染页面，再由浏览器接管交互。它也提供延迟静态生成与服务端渲染等选项。

[gatsbyjs.com](https://www.gatsbyjs.com/docs/conceptual/rendering-options/)　·　[独立练习](#try-f0902)

</details>

静态站点生成器在发布前把内容、数据和模板合成文件。这里的输入是配置和 React 页面，产物在 public。适用于公开且变化频率可控的帮助内容。若门槛在结算时可能变化，还需在下单接口按真实规则校验。

```sh
npm install --legacy-peer-deps
npm run build
npm run serve
```

从 `http://127.0.0.1:8373/` 打开。这里用 React 18 配合 Gatsby 5 的插件环境。保留 package.json 的 ajv 8 依赖，若 ajv-keywords 报缺少 codegen，检查 npm ls ajv 中是否错误解析成不兼容的大版本。原生依赖需要正确下载平台二进制和安装脚本，若提示 sharp 无法加载，先检查平台、Node 版本和安装日志。平时可单独运行 `npm run dev`，开发图形查询页位于 `/___graphql`。

**[gatsby-config.js](gatsby-config.js)**

```js
module.exports={
  siteMetadata:{
    title:'书店帮助',
    minimum:2
  }
};
```
**[src/pages/index.js](src/pages/index.js)**

```js
import * as React from 'react';
import {graphql,Link} from 'gatsby';

export default function Home({data}){
  const {title,minimum}=data.site.siteMetadata;
  return <main>
    <h1>{title}</h1>
    <p>演示区满 {minimum} 本免运费</p>
    <Link to="/order/">下单步骤</Link>
  </main>;
}
export const query=graphql`
  query StoreHelp {
    site { siteMetadata { title minimum } }
  }
`;
export const Head=()=> <title>配送说明</title>;
```
**[src/pages/order.js](src/pages/order.js)**

```js
import * as React from 'react';
import {Link} from 'gatsby';
export default function Order(){
  return <main><h1>下单步骤</h1>
    <p>先核对商品，再选择数量。</p>
    <Link to="/">返回帮助</Link>
  </main>;
}
export const Head=()=> <title>下单步骤</title>;
```

## 从数据往回追

1. siteMetadata 中的 minimum 是数字 2。把页面查询 StoreHelp 粘入开发环境的 GraphiQL，确认返回层次是 site → siteMetadata → minimum。
2. Gatsby 从页面中抽取命名查询，构建时把结果作为 data 传给页面。普通子组件如需数据，可由页面通过 props 传下去，或按场景使用 useStaticQuery。
3. src/pages/index.js 与 order.js 对应 `/` 和 `/order/`。Link 允许客户端导航。直接访问第二个 URL 时，服务器也要能找到 `public/order/index.html`。
4. 查看 public/index.html 中的免运费文字。React 可能在相邻文本间插入注释，读取 DOM 的 textContent 更容易核对数值。关闭脚本再刷新，原始正文与链接仍然可用。

## 改写与排错

把免运费从 2 本改为 3 本，再给订单页也显示同一阈值。改动配置文件之后只刷新现有生产服务会发生什么？

<details>
<summary>核对</summary>

在 order.js 也导入 graphql，导出名为 OrderHelp 的页面查询，取同一字段。让 Order 接收 data，渲染该字段。配置改动后重新启动开发服务或重新 build 再 serve。若查询报字段不存在，检查字段拼写和来源是否参与本次构建。若新构建是 3 而访问仍为 2，核对服务目录与缓存。不要在路由间复制数字常量。

</details>

[文件路由](https://www.gatsbyjs.com/docs/reference/routing/creating-routes/) · [GraphQL 数据层](https://www.gatsbyjs.com/docs/reference/graphql-data-layer/graphql-api/)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0901"></a>

### 静态站点生成器（Static Site Generator）

关闭生成器进程，只用普通静态服务器提供网站，直接访问二级路径和刷新。

<details>
<summary>核对做法与结果</summary>

输出目录应已有 HTML 和相对资源。若首页正常但深链失败，检查目录索引文件和链接前缀。修改输入后需再次构建和发布，不能依赖开发服务器动态补页。

[回看讲解](#learn-f0901)

</details>

<a id="try-f0902"></a>

### Gatsby

修改 Gatsby 的免运费门槛，指出构建期间查询发生的位置，并查找静态 HTML 中的新数字。

<details>
<summary>核对做法与结果</summary>

项目在构建时从站点配置经 GraphQL 取得数据。先在开发查询页验证字段，再重新 build，直接从 public 访问两条路径。浏览器无需运行一个额外的 GraphQL 服务。

[回看讲解](#learn-f0902)

</details>

---

[← 上一章](../02-nuxt/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-03)　·　[下一章 →](../04-hugo/README.md)
