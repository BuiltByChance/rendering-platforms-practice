# 04　Hugo 用两套模板生成带目录的帮助站

[← 上一章](../03-gatsby/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-04)　·　[下一章 →](../05-jekyll/README.md)

**验收目标**　不依赖主题，把两份内容转换成可在子目录发布的独立页面，并确保能往返。

**实测**　Hugo 0.172 基础版。生成 HTML，检查条目顺序、Markdown 转换和 /manual/ 前缀

<details>
<summary>本章文件 · 5 份</summary>

- [content/order.md](content/order.md)
- [content/shipping.md](content/shipping.md)
- [hugo.toml](hugo.toml)
- [layouts/home.html](layouts/home.html)
- [layouts/page.html](layouts/page.html)

</details>

<a id="learn-f0903"></a>

**先读懂这一步**　[Hugo](../../learn/hugo.md)

<details>
<summary>先修回顾与原始资料 · Hugo</summary>

**Hugo**　Hugo 以内容文件、布局模板和站点配置为输入，适合组织文档、博客与分类页，提供本地预览和正式构建命令。

[gohugo.io](https://gohugo.io/getting-started/quick-start/)　·　[独立练习](#try-f0903)

</details>

从 [Hugo 安装说明](https://gohugo.io/installation/) 取得相应平台的程序，执行 `hugo version`。这份练习采用 0.146 以后的模板命名。在本章运行 `hugo server --bind 127.0.0.1 --baseURL http://127.0.0.1:1313/manual/`，访问 `http://127.0.0.1:1313/manual/`，按「下单」「配送」再返回目录。终端 Ctrl+C 停止。

**[hugo.toml](hugo.toml)**

```toml
baseURL = "https://example.org/manual/"
title = "书店帮助"
locale = "zh-cn"
disableKinds = ["taxonomy","term","RSS","sitemap","section"]
```
**[content/order.md](content/order.md)**

```md
+++
title = "下单"
weight = 10
+++

先确认书名，再选择数量。
```
**[content/shipping.md](content/shipping.md)**

```md
+++
title = "配送"
weight = 20
+++

演示区满 **两本** 免运费。
```

前置元数据位于 +++ 之间，使用 TOML。标题和顺序都来自元数据，正文用 Markdown。示例关闭没有使用的页面种类，减少需要准备的布局。检查 draft、日期与文件路径可以排查为何文章没有生成。

**[layouts/home.html](layouts/home.html)**

```html
<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>{{ .Site.Title }}</title>
<h1>{{ .Site.Title }}</h1>
<ol>{{ range .Site.RegularPages.ByWeight }}
  <li><a href="{{ .RelPermalink }}">{{ .Title }}</a></li>
{{ end }}</ol></html>
```
**[layouts/page.html](layouts/page.html)**

```html
<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>{{ .Title }} · {{ .Site.Title }}</title>
<a href="{{ .Site.Home.RelPermalink }}">返回帮助</a>
<h1>{{ .Title }}</h1>
<article>{{ .Content }}</article></html>
```

首页的点代表当前页面。进入 range 后，点指向正在迭代的那一篇，因此 Title 和 RelPermalink 随条目变化。ByWeight 把小权重放在前面。独立内容页把 Content 放入 article，Markdown 的加粗会变成 strong。RelPermalink 根据站点地址带上所需路径前缀。

## 用产物排查故障

执行 `hugo --minify`，核对 `public/index.html` 中存在 `/manual/order/`，`public/shipping/index.html` 中包含加粗的「两本」。把这个 public 的内容部署到域名的 /manual/ 位置。如果直接把 public 目录作为服务器根路径，构建时的前缀就不匹配。想在根路径试跑，可用 `hugo --baseURL http://127.0.0.1:8374/ --destination preview` 后执行 `python -m http.server 8374 --bind 127.0.0.1 --directory preview`。

## 练习

加上「支付」并让它恰好排在下单和配送中间，随后切到 /guide/ 子路径。无需修改模板。

<details>
<summary>验收</summary>

复制 order.md 为 payment.md，改标题、正文，把 weight 设成 15。构建时传 `--baseURL https://example.org/guide/` 并指定新的输出目录。首页三条路径依次以 order、payment、shipping 结尾，进入支付再返回的地址仍含 /guide/。路径丢前缀时检查有无手写根路径链接。

</details>

[模板语法](https://gohugo.io/templates/introduction/) · [模板种类](https://gohugo.io/templates/types/) · [相对 URL](https://gohugo.io/functions/urls/relurl/)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0903"></a>

### Hugo

将 Hugo 文档站从根路径迁至 /guide/，给它增加退货页面。

<details>
<summary>核对做法与结果</summary>

新建内容文件，确认未设为草稿，用相应 baseURL 构建。列表由布局枚举，链接由站点和页面 URL 辅助生成。检查标题、详情路径、返回首页都含且只含一次 /guide/。

[回看讲解](#learn-f0903)

</details>

---

[← 上一章](../03-gatsby/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-04)　·　[下一章 →](../05-jekyll/README.md)
