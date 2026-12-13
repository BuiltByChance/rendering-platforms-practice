# 页面渲染、发布与跨端开发 · 从头学

[专题首页](../README.md)　·　[从保存文件开始](basics/README.md)　·　[查语法](basics/symbols.md)　·　[逐步看](walk.md)　·　[按词找练习](../practice/index.md)　·　[闭卷自测](../practice/quiz.md)

同一张商品页，先看首次返回的 HTML 里有什么，再追问数据何时取、谁生成文件、页面何时能点击。

## 先完成一件小事　判断书名在哪里生成

[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md) → [标签、样式、DOM 和点击事件](basics/page.md) → [CSR](csr.md) → [SSG](ssg.md) → [SSR](ssr.md)

先看第一次返回的 HTML，再看执行脚本后的页面。指出生成书名的时间和地点。

## 逐篇学习

第一次读代码，先按 [基础课目录](basics/README.md) 选择要补的写法。每篇开头给出本篇会用到的基础。遇到长程序先跟一组明确输入，看执行到哪一行时结果发生变化。每篇结尾有一道情境题，先选答案，再展开三种说法的理由，最后独立修改配套程序。

| 顺序 | 这篇解决什么问题 | 动手 |
| ---: | --- | --- |
| 01 | [元框架做了什么，为什么新建一个文件就能多一个网址](meta-frameworks.md) | [实作 01](../practice/01-next/README.md#learn-f0801) · [自己试](../practice/01-next/README.md#try-f0801) |
| 02 | [CSR 客户端渲染为什么收到 200 仍然可能是空白页](csr.md) | [实作 02](../practice/02-nuxt/README.md#learn-f0805) · [自己试](../practice/02-nuxt/README.md#try-f0805) |
| 03 | [Next.js 怎样把一张商品页分给服务器和浏览器](nextjs.md) | [实作 01](../practice/01-next/README.md#learn-f0802) · [自己试](../practice/01-next/README.md#try-f0802) |
| 04 | [SSG 静态站点生成，把哪一次计算提前了](ssg.md) | [实作 01](../practice/01-next/README.md#learn-f0807) · [自己试](../practice/01-next/README.md#try-f0807) |
| 05 | [SSR 服务端渲染为什么要等这次请求到来](ssr.md) | [实作 01](../practice/01-next/README.md#learn-f0806) · [自己试](../practice/01-next/README.md#try-f0806) |
| 06 | [ISR 增量静态再生成的五秒，为什么等完还会看到旧价格](isr.md) | [实作 01](../practice/01-next/README.md#learn-f0808) · [自己试](../practice/01-next/README.md#try-f0808) |
| 07 | [API 路由怎么让同一站点既会返回网页，也会返回数据](api-routes.md) | [实作 01](../practice/01-next/README.md#learn-f0809) · [自己试](../practice/01-next/README.md#try-f0809) |
| 08 | [Nuxt.js 里一个 Vue 页面怎样在服务器取一次数据，点击再取一次](nuxt.md) | [实作 02](../practice/02-nuxt/README.md#learn-f0803) · [自己试](../practice/02-nuxt/README.md#try-f0803) |
| 09 | [混合渲染模式怎样为同一个站点分配不同生成时机](hybrid-rendering.md) | [实作 01](../practice/01-next/README.md#learn-f0804) · [自己试](../practice/01-next/README.md#try-f0804) |
| 10 | [静态站点生成器怎样把两条文字做成一座能点击的网站](static-generator.md) | [实作 03](../practice/03-gatsby/README.md#learn-f0901) · [自己试](../practice/03-gatsby/README.md#try-f0901) |
| 11 | [Gatsby 怎样把构建时查到的免运门槛写进网页](gatsby.md) | [实作 03](../practice/03-gatsby/README.md#learn-f0902) · [自己试](../practice/03-gatsby/README.md#try-f0902) |
| 12 | [Hugo 里一篇 Markdown 怎样变成页面和目录上的一条链接](hugo.md) | [实作 04](../practice/04-hugo/README.md#learn-f0903) · [自己试](../practice/04-hugo/README.md#try-f0903) |
| 13 | [Jekyll 里一篇带日期的文章怎样进入首页](jekyll.md) | [实作 05](../practice/05-jekyll/README.md#learn-f0904) · [自己试](../practice/05-jekyll/README.md#try-f0904) |
| 14 | [静态资源托管为什么首页正常，二级页却没有样式](static-hosting.md) | [实作 06](../practice/06-host/README.md#learn-f0905) · [自己试](../practice/06-host/README.md#try-f0905) |
| 15 | [Netlify 怎样从项目文件夹中挑出真正要公开的那三份文件](netlify.md) | [实作 06](../practice/06-host/README.md#learn-f0906) · [自己试](../practice/06-host/README.md#try-f0906) |
| 16 | [Vercel 上的预览已经是 B，为什么正式网址还是 A](vercel.md) | [实作 06](../practice/06-host/README.md#learn-f0907) · [自己试](../practice/06-host/README.md#try-f0907) |
| 17 | [GitHub Pages 为什么提交了网页，打开仓库却看到说明文件](github-pages.md) | [实作 06](../practice/06-host/README.md#learn-f0908) · [自己试](../practice/06-host/README.md#try-f0908) |
| 18 | [前端跨平台开发先决定哪些代码可以共用](cross-platform.md) | [实作 07](../practice/07-native/README.md#learn-f0909) · [自己试](../practice/07-native/README.md#try-f0909) |
| 19 | [React Native 的 View、Text、Pressable 如何组成一张能增减的书单](react-native.md) | [实作 07](../practice/07-native/README.md#learn-f0910) · [自己试](../practice/07-native/README.md#try-f0910) |
| 20 | [Flutter Web 从 Dart 的第一个括号读到按钮为什么会变灰](flutter-web.md) | [实作 08](../practice/08-flutter/README.md#learn-f0911) · [自己试](../practice/08-flutter/README.md#try-f0911) |

---

[专题首页](../README.md)　·　[从保存文件开始](basics/README.md)　·　[查语法](basics/symbols.md)　·　[逐步看](walk.md)　·　[按词找练习](../practice/index.md)　·　[闭卷自测](../practice/quiz.md)
