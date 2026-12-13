# 05　Jekyll 从带日期的 Markdown 生成更新记录

[← 上一章](../04-hugo/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-05)　·　[下一章 →](../06-host/README.md)

**验收目标**　用 Liquid 和布局复用一套导航，在文章、归档与站点目录间正确跳转。

**实测**　Ubuntu 24.04 与 Jekyll 4.3.2。验证文章路由、日期顺序、站点子路径和正文过滤器

<details>
<summary>本章文件 · 6 份</summary>

- [_config.yml](_config.yml)
- [_layouts/base.html](_layouts/base.html)
- [_posts/2025-01-02-order.md](_posts/2025-01-02-order.md)
- [_posts/2025-01-03-shipping.md](_posts/2025-01-03-shipping.md)
- [Gemfile](Gemfile)
- [index.html](index.html)

</details>

<a id="learn-f0904"></a>

**先读懂这一步**　[Jekyll](../../learn/jekyll.md)

<details>
<summary>先修回顾与原始资料 · Jekyll</summary>

**Jekyll**　Jekyll 用布局、模板与内容文件生成静态网页。文件开头由分隔线包围的 YAML 块称为 Front Matter，用于声明页面元数据。

[jekyllrb.com](https://jekyllrb.com/docs/front-matter/)　·　[独立练习](#try-f0904)

</details>

按 [Jekyll 安装说明](https://jekyllrb.com/docs/installation/) 准备 Ruby、Bundler 和本机编译工具。进入本目录。使用 [Gemfile](Gemfile) 安装项目所需版本，给项目使用独立依赖目录。

```sh
bundle config set --local path vendor/bundle
bundle install
bundle exec jekyll build
bundle exec jekyll serve --host 127.0.0.1
```

已通过系统发行版完整安装 Jekyll 时，可直接使用 `jekyll build` 和 `jekyll serve --host 127.0.0.1`。本章实际验证了发行版构建命令。浏览器访问 `http://127.0.0.1:4000/manual/`。更改 _config.yml 后重启开发服务。

**[_config.yml](_config.yml)**

```yaml
title: 书店帮助
url: "https://example.org"
baseurl: "/manual"
permalink: /articles/:title/
exclude: [README.md, Gemfile, Gemfile.lock, vendor]
```
**[_layouts/base.html](_layouts/base.html)**

```html
<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>{{ page.title | escape }} · {{ site.title | escape }}</title>
<nav><a href="{{ '/' | relative_url }}">{{ site.title | escape }}</a></nav>
<h1>{{ page.title | escape }}</h1>
<article>{{ content }}</article></html>
```

`url` 是站点源，`baseurl` 是子路径。布局文件里 site 读取全局配置，page 读取当前条目的前置元数据，content 是该条目经过转换的正文。对于纯文字标题用 escape，站内 URL 交给 relative_url 统一处理。不要把整段已渲染的正文再次转义成标签文字。

**[index.html](index.html)**

```html
---
layout: base
title: 更新记录
---
<ol>
  {% for item in site.posts %}
  <li><a href="{{ item.url | relative_url }}">{{ item.title | escape }}</a>
  <time>{{ item.date | date: "%Y-%m-%d" }}</time></li>
  {% endfor %}
</ol>
```
**[_posts/2025-01-03-shipping.md](_posts/2025-01-03-shipping.md)**

```md
---
layout: base
title: 配送
---
演示区满 **两本** 免运费。
```

## 先看生成目录再发布

带前置元数据的首页会执行 Liquid。for 遍历默认按时间倒序的文章集合。_posts 文件名中的日期决定文章的默认发布时间，后面一段参与生成 URL。另一篇 [下单](_posts/2025-01-02-order.md) 更早，所以排在配送后面。

检查 `_site/index.html` 中第一条链接为 `/manual/articles/shipping/`，实际输出是 `_site/articles/shipping/index.html`。部署时把 _site 内容放在 /manual/ 下。直接把原仓库当成静态网页上传，会暴露模板并且无法替换 Liquid 表达式。静态输出里也要排除构建文件与私有数据。

## 变式

新加一篇 2025 年 1 月 4 日的售后说明，并将首页只保留最近两条。另建一篇未来日期文章，比较普通构建与 `jekyll build --future`。

<details>
<summary>自查</summary>

文件为 `_posts/2025-01-04-returns.md`，包含 layout 与 title。将循环改成 `{% for item in site.posts limit:2 %}`。正常构建先售后后配送，旧下单页仍在 _site 中。未到发布日期的文章通常不会进入普通构建，显式允许未来文章时会改变首页排序。发布前重新按预期参数构建。

</details>

[布局](https://jekyllrb.com/docs/step-by-step/04-layouts/) · [文章](https://jekyllrb.com/docs/step-by-step/08-blogging/) · [构建配置](https://jekyllrb.com/docs/configuration/options/)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0904"></a>

### Jekyll

给 Jekyll 增加一篇已发布文章，首页只显示最新两篇，检查子路径下的链接。

<details>
<summary>核对做法与结果</summary>

文件名遵守日期与标题规则，保留 front matter。Liquid 遍历 site.posts 并 limit:2，链接用 relative_url 处理 baseurl。查 _site 中的输出，排除未来日期导致的缺页。

[回看讲解](#learn-f0904)

</details>

---

[← 上一章](../04-hugo/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-05)　·　[下一章 →](../06-host/README.md)
