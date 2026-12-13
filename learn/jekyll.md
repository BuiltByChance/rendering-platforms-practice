# Jekyll 里一篇带日期的文章怎样进入首页

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/05-jekyll/README.md)　·　[独立练习](../practice/05-jekyll/README.md#try-f0904)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[保存、修改和重新打开第一个网页](basics/files.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)　·　[配置文件、缩进、环境变量与占位符](basics/config.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)

**需要时回看**　[静态站点生成器](static-generator.md)

有一套书店帮助文档，想把每次改动都按日期放进「更新记录」。每天只补一篇 Markdown，首页自动列出标题和日期，点进去又能回首页。Jekyll 是常用的静态站点生成器，这种按文章日期整理内容的任务适合用它理解布局和模板循环。

## 认清几种文件各自的工作

在 `practice/05-jekyll` 副本练习。先看文件，不必一上来把 Ruby 学完。

| 文件 | 负责哪一项 |
| --- | --- |
| Gemfile | 列出这个项目用到的 Ruby 包和版本条件 |
| _config.yml | 全站标题、地址前缀、文章链接规律 |
| _posts/2025-01-03-shipping.md | 一篇内容，文件名包含日期 |
| _layouts/base.html | 多张页面一起使用的网页外壳 |
| index.html | 生成首页的内容，包括遍历文章的循环 |
| _site/ | 运行构建后供查看和托管的产物 |

Ruby 是运行程序的语言，gem 是它的包，Bundler 用来安装和选用项目需要的包。按 [Jekyll 官方安装说明](https://jekyllrb.com/docs/installation/) 准备环境。在有 Gemfile 的目录依次执行。

```sh
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll build
bundle exec jekyll serve --host 127.0.0.1
```

第一行把依赖位置配置在当前项目，第二行安装。`bundle exec` 指用这份工程选定的依赖来执行后面的命令。build 生成文件，serve 启动预览。若已经使用发行版提供的完整 Jekyll 环境，可以按配套实作直接用 jekyll build 与 jekyll serve。打开 `http://127.0.0.1:4000/manual/`。本项目的 baseurl 为 /manual，根地址有区别。

## 从配送文章走到单篇页面

打开已有的 `_posts/2025-01-03-shipping.md`。原文件的核心是下面几行。

```markdown
---
layout: base
title: 配送
---
演示区满 **两本** 免运费。
```

两行短横线要从文件开头出现，中间叫前置元数据。这里使用 YAML，冒号后留空格。layout 选择 _layouts 里的 base.html，title 交给模板做标题。正文的双星号让“两本”加粗。文件名按年、月、日和短名组成，短名 shipping 还会用于生成该站点的链接。

打开 `_layouts/base.html`，先只看下面三行。

```html
<nav><a href="{{ '/' | relative_url }}">{{ site.title | escape }}</a></nav>
<h1>{{ page.title | escape }}</h1>
<article>{{ content }}</article>
```

Liquid 是这里用的模板语言。`{{ … }}` 表示将结果写到当前位置。`site.title` 来自站点配置，值是「书店帮助」。`page.title` 取当前文章自己的「配送」。竖线把左边结果交给右边的处理器，叫过滤器。escape 把纯文字中的特殊符号处理成适合放入 HTML 的形式。relative_url 用站点配置处理路径。content 是已转换的正文，要保留其中的段落和加粗标签。

## 为什么首页有两条

首页也有前置元数据，所以其中的模板命令会被处理。读这段时，把一轮看成在生成一个 li。

```html
<ol>
  {% for item in site.posts %}
    <li><a href="{{ item.url | relative_url }}">{{ item.title | escape }}</a></li>
  {% endfor %}
</ol>
```

`{% … %}` 表示执行一种控制操作。for 从 site.posts 中逐篇取当前文章，在本轮叫 item。endfor 标记循环结束。默认按日期从新到旧，1 月 3 日的配送排在 1 月 2 日的下单前面。原工程还把 `item.date` 交给 date 过滤器，以年、月、日的形式显示。

停止服务，运行一次 build。实际文件 `_site/articles/shipping/index.html` 可以和发布时的链接 `/manual/articles/shipping/` 对起来。/manual/ 表示这座站点被放在哪个子路径。链接前缀变化时，改配置后要重启开发服务并重新构建。

<details>
<summary>自己完成　新增一篇比配送晚一天的售后说明，首页只显示最近两条，旧下单页还能访问吗？</summary>

增加 `_posts/2025-01-04-returns.md`。保留 layout，title 改成「售后」，填写正文。将首页循环开始改为 `{% for item in site.posts limit:2 %}`。重新构建，首页依次是售后和配送。限制循环展示条数不影响单篇文件的生成，下单文章仍在。若文章没出现，核对日期、文件名、前置元数据以及是否被视作未来文章。

</details>

[布局与 content](https://jekyllrb.com/docs/layouts/)　·　[文章及文件名](https://jekyllrb.com/docs/posts/)　·　[配置选项](https://jekyllrb.com/docs/configuration/options/)

## 换个情况，自己判断

按 Jekyll 的普通文章约定，在 &#95;posts 新增文件，页面可见却没进文章列表。想让生成器按日期识别，应先核对什么？

- **A**　文章文件名、日期和发布状态
- **B**　全站样式表所在目录和文件名
- **C**　Markdown 正文中展示的发布日期

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 普通文章文件名需符合日期和名称约定，如 2026-01-01-title.md。还要留意未来日期及未发布设置。

**如果你选了 B**　样式表影响显示。先核对生成结果里有没有这篇文章。

**如果你选了 C**　正文里的日期可以给读者看，生成器还要按文件名与元数据来识别。

</details>

---

**继续动手**　[Jekyll 从带日期的 Markdown 生成更新记录](../practice/05-jekyll/README.md)　·　[独立完成一道变式](../practice/05-jekyll/README.md#try-f0904)

**原始资料**　[jekyllrb.com](https://jekyllrb.com/docs/front-matter/)

[← Hugo](hugo.md)　·　[专题目录](README.md)　·　[静态资源托管 →](static-hosting.md)
