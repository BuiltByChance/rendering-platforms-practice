# Hugo 里一篇 Markdown 怎样变成页面和目录上的一条链接

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/04-hugo/README.md)　·　[独立练习](../practice/04-hugo/README.md#try-f0903)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[保存、修改和重新打开第一个网页](basics/files.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)　·　[配置文件、缩进、环境变量与占位符](basics/config.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)

**需要时回看**　[静态站点生成器](static-generator.md)

在帮助站里新增一篇「支付」，希望它出现在「下单」和「配送」之间。我们只想写正文、标题和顺序，不想为每一篇重新制作导航。Hugo 是一个静态站点生成器，这个例子让它使用两份模板。一份负责单篇页面，另一份负责列出文章。

## 先在本机看到第一版

按 [Hugo 安装说明](https://gohugo.io/installation/) 准备对应系统的程序，打开终端运行 `hugo version`。本章使用 0.146 以后的模板命名，在 0.172 系列演示。复制 `practice/04-hugo`，进入副本运行下面的命令。

```sh
hugo server --bind 127.0.0.1 --baseURL http://127.0.0.1:1313/manual/
```

server 启动预览，bind 限制本机访问，baseURL 说明站点从哪个网址开始。浏览器打开 `http://127.0.0.1:1313/manual/`。先点「配送」再返回，留意地址里一直包含 /manual/。这是我们有意设置的站点所在子路径。

保留预览终端，再打开文件夹。hugo.toml 保存全站设置。content 里面是每篇文章。layouts 里面的 home.html 和 page.html 规定怎样将数据写进 HTML。到目前为止并不需要安装第三方主题。

## 新增一篇文章

建立 `content/payment.md`，填入以下内容。

```markdown
+++
title = "支付"
weight = 15
+++

请先核对 **应付金额**，再提交订单。
```

两条 `+++` 之间的部分是前置元数据。这里用 TOML 表达，title 是文本，weight 是数字。下面的正文用 Markdown，前后各两个星号让中间文字加粗。保存后在预览中查看。原来下单的权重是 10，配送是 20。现在 15 恰好在中间。

## 去模板里面找出是谁决定顺序的

打开 `layouts/home.html`，其中的目录可以整理成以下形式。

```html
<ol>
  {{ range .Site.RegularPages.ByWeight }}
    <li><a href="{{ .RelPermalink }}">{{ .Title }}</a></li>
  {{ end }}
</ol>
```

`ol` 是有序列表，li 是其中一项。`{{ … }}` 里面的内容由 Hugo 的模板引擎处理。点号代表当前看到的那份数据。进入循环前，点号指首页。`.Site` 取站点，RegularPages 是普通内容页面的集合，ByWeight 请求按权重排序。

`range` 为每一篇文章运行一遍中间的片段，`end` 标记循环到此结束。进入循环后点号临时指向这一篇。走到 payment 时，`.Title` 得到「支付」，`.RelPermalink` 得到带站点子路径的 `/manual/payment/`。如果在循环中总是写站点标题，三项就会看起来一模一样。

再打开 layouts/page.html，里面的 `{{ .Content }}` 是这篇正文转换成的 HTML。`{{ .Site.Home.RelPermalink }}` 则从当前页回到站点，再找首页地址。换文章后仍能共用相同模板。

## 在没启动预览的情况下核对文件

停止预览，运行 `hugo --minify`。minify 尝试压缩输出。看 public/index.html 中三条链接的顺序，打开 public/payment/index.html 搜索 strong，应该能找到加粗的「应付金额」。地址中有 /manual/，却没有 public/manual/payment 这个目录，因为部署时会把 public 的内容放在站点的 /manual/ 位置。

想测试站点从根路径开始的情况，可以把下面两个命令依次运行，再打开 `http://127.0.0.1:8374/`。第一个命令将构建结果单独放进 preview，第二个命令让本机静态服务以它为根。

```sh
hugo --baseURL http://127.0.0.1:8374/ --destination preview
python -m http.server 8374 --bind 127.0.0.1 --directory preview
```

<details>
<summary>改写　现在希望配送排在第一项，地址前缀改成 /guide/，要修改目录模板吗？</summary>

将配送内容的 weight 改为 5，保持支付 15、下单 10。构建时指定 `--baseURL https://example.org/guide/`，并用新的输出目录检查结果。应是配送、下单、支付。链接前缀都为 /guide/。如果标题顺序正确但点击出错，检查是否在模板里手写了根路径，或者静态服务实际把目录装在不同位置。

</details>

[前置元数据](https://gohugo.io/content-management/front-matter/)　·　[模板中的当前对象](https://gohugo.io/templates/introduction/)

## 换个情况，自己判断

Hugo 中一篇文章前置设置了 draft: true。本机预览带 -D 可以看到，默认发布构建里却没有，先查哪一处？

- **A**　把已生成的其他文章全部改成同一标题
- **B**　比较预览和发布有没有包含草稿
- **C**　把模板里的字号调大

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** -D 会纳入草稿。确认文章可以公开后再改草稿标记，并检查实际生成目录。

**如果你选了 A**　标题改变不解决这篇草稿被排除的问题，还会使辨认结果更困难。

**如果你选了 C**　如果输出里根本没有这篇文章，字号不会让构建器选中它。

</details>

---

**继续动手**　[Hugo 用两套模板生成带目录的帮助站](../practice/04-hugo/README.md)　·　[独立完成一道变式](../practice/04-hugo/README.md#try-f0903)

**原始资料**　[gohugo.io](https://gohugo.io/getting-started/quick-start/)

[← Gatsby](gatsby.md)　·　[专题目录](README.md)　·　[Jekyll →](jekyll.md)
