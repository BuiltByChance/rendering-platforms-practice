# 页面渲染、发布与跨端开发实战笔记

同一张商品页，先看首次返回的 HTML 里有什么，再追问数据何时取、谁生成文件、页面何时能点击。

**第一次学**　[从保存文件、运行命令开始](learn/basics/README.md)　·　[看懂术语和符号](learn/basics/symbols.md)　·　[逐步看](learn/walk.md)　·　[第 1 篇　元框架做了什么，为什么新建一个文件就能多一个网址](learn/meta-frameworks.md)　·　[全部 20 篇讲解](learn/README.md)

**短路线**　[判断书名在哪里生成](learn/README.md)　先看第一次返回的 HTML，再看执行脚本后的页面。指出生成书名的时间和地点。

做一个书店网站。商品目录适合提前生成，库存要按请求查询，促销可以短暂过期。帮助页需要能在项目子路径直接打开，移动端书单还要能在点击时更新。每一章都能单独运行。

**准备**　前 3 章与第 7 章使用 Node.js 24 和 npm。Hugo、Jekyll、Flutter 按对应章节单独安装。只想练静态托管时可直接从第 6 章开始，本机预览使用 Python 3。不必同时注册三家平台。

[下载源码与笔记 ZIP](https://github.com/BuiltByChance/rendering-platforms-practice/archive/refs/heads/main.zip)　·　[首次运行指南](https://github.com/BuiltByChance/web-protocols-review/blob/main/GETTING_STARTED.md)　·　[按词查找](practice/index.md)　·　[闭卷自测](practice/quiz.md)　·　[离线阅读](https://github.com/BuiltByChance/rendering-platforms-practice/raw/refs/heads/main/workshop.html)　·　[18 个专题总目录](https://github.com/BuiltByChance/web-protocols-review/blob/main/WORKSHOPS.md)

**8 章 · 20 个条目 · 20 道分项练习与对应解法 · 1 道改错挑战 · 1 项综合验收**

## 按技术从头看

先看讲解中的例子，做篇末情境题，对照三种说法的理由。再合上答案自己改一个条件，到配套实作对照源码。

**01　Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成**

[元框架](learn/meta-frameworks.md)　·　[Next.js](learn/nextjs.md)　·　[SSG](learn/ssg.md)　·　[SSR](learn/ssr.md)　·　[ISR](learn/isr.md)　·　[API 路由](learn/api-routes.md)　·　[混合渲染模式](learn/hybrid-rendering.md)

**02　Nuxt 把服务端页面、纯客户端工作台和静态帮助放在一起**

[CSR](learn/csr.md)　·　[Nuxt.js](learn/nuxt.md)

**03　Gatsby 把页面组件和构建期查询变成静态文件**

[静态站点生成器](learn/static-generator.md)　·　[Gatsby](learn/gatsby.md)

**04　Hugo 用两套模板生成带目录的帮助站**

[Hugo](learn/hugo.md)

**05　Jekyll 从带日期的 Markdown 生成更新记录**

[Jekyll](learn/jekyll.md)

**06　同一份静态产物如何交给三种平台**

[静态资源托管](learn/static-hosting.md)　·　[Netlify](learn/netlify.md)　·　[Vercel](learn/vercel.md)　·　[GitHub Pages](learn/github-pages.md)

**07　React Native 用同一组件实现带上限的移动书单**

[前端跨平台](learn/cross-platform.md)　·　[React Native](learn/react-native.md)

**08　Flutter Web 创建书单、测试交互并交付浏览器产物**

[Flutter Web](learn/flutter-web.md)

## 第一次动手

从仓库下载 ZIP 并解压。准备 Python 3 与浏览器，进入 [practice/06-host](practice/06-host/README.md)。

`python -m http.server 8376 --bind 127.0.0.1 --directory public`

**通过条件**　从 http://127.0.0.1:8376/ 进入详情页，刷新后仍有样式。

## 改错挑战

**[部署到子目录以后，为什么只有详情页丢了样式](practice/challenge/README.md)**　模拟浏览器解析相对资源地址，找出入口正常而深层页面失败的原因。

在 `practice/challenge` 中先运行检查，观察失败再改代码。初始版本故意保留问题。Python 3.13。已验证初始实现触发失败，参考实现通过同一套 5 项检查。

## 为商品页、帮助站和移动端选择生成与发布方式

各章以对应的章节文件夹为工作目录。先预测结果，再运行示例。完成章末的改写任务后，用下方综合练习检验自己能否脱离原代码。

| 章节 | 完成时能验证什么 | 验证范围 |
| --- | --- | --- |
| [01　Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成](practice/01-next/README.md) | 给目录、库存与促销选择不同生成时机，拿响应正文和二次请求证明选择生效。 | 实测 |
| [02　Nuxt 把服务端页面、纯客户端工作台和静态帮助放在一起](practice/02-nuxt/README.md) | 用 routeRules 指定三个页面的渲染方式，区分查看响应与观察实时 DOM。 | 实测 |
| [03　Gatsby 把页面组件和构建期查询变成静态文件](practice/03-gatsby/README.md) | 从站点配置取免运费门槛，生成独立页面，证明浏览器无需再访问 GraphQL 服务。 | 实测 |
| [04　Hugo 用两套模板生成带目录的帮助站](practice/04-hugo/README.md) | 不依赖主题，把两份内容转换成可在子目录发布的独立页面，并确保能往返。 | 实测 |
| [05　Jekyll 从带日期的 Markdown 生成更新记录](practice/05-jekyll/README.md) | 用 Liquid 和布局复用一套导航，在文章、归档与站点目录间正确跳转。 | 实测 |
| [06　同一份静态产物如何交给三种平台](practice/06-host/README.md) | 能选对构建根目录与发布目录，预览、验收、切换版本并还原站点。 | 部分实测 |
| [07　React Native 用同一组件实现带上限的移动书单](practice/07-native/README.md) | 写出不直接依赖 DOM 的界面，说明组件、事件与平台宿主的分工。 | 部分实测 |
| [08　Flutter Web 创建书单、测试交互并交付浏览器产物](practice/08-flutter/README.md) | 用 Dart 状态管理复现 0 至 3 本的计数器，独立完成脚手架、测试、构建与本地预览。 | 实测 |

## 独立验收

为一个书店准备四份交付物。目录中带一个交互按钮。库存 API 对未知商品返回 404。帮助页可在禁用脚本时通过二级路径访问。移动书单到 3 本时禁用新增，重置后恢复。

<details>
<summary>用证据核对选择</summary>

交付两份相隔几秒的原始 HTML，对照目录与库存的生成时机。留下两种商品请求的状态和响应。用静态文件服务器直接刷新帮助子页，核对资源 Content-Type。用组件测试或浏览器操作重放书单的 0、1、2、3、重置。若准备把整站搬到静态空间，列出所有仍需要服务器的接口和重新验证逻辑，为它们安排独立运行环境。

</details>

## 怎样核对

每章开头注明实际验证的环境和边界。章内可展开概念回顾和原始资料。示例使用练习数据，真实系统还需根据版本、权限、容量与部署环境核对。

**离线复习**　解压后打开 `workshop.html`，点「入门 → 动手改代码」试运行简单的网页。可以在代码旁查语法、选择情境题答案并查看理由、在本机记录进度。首次装依赖和查阅外部资料可能需要网络。

## 接着练

[16　容器、编排与云平台](https://github.com/BuiltByChance/cloud-native-devops-review)　·　[17　服务监控、日志与前端观测](https://github.com/BuiltByChance/observability-practice)

[跨专题总目录](https://github.com/BuiltByChance/web-protocols-review/blob/main/WORKSHOPS.md)　·　[双窗口综合项目](https://github.com/BuiltByChance/web-protocols-review/blob/main/practice/project/README.md)
