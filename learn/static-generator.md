# 静态站点生成器怎样把两条文字做成一座能点击的网站

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/03-gatsby/README.md)　·　[独立练习](../practice/03-gatsby/README.md#try-f0901)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[保存、修改和重新打开第一个网页](basics/files.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)　·　[Python 变量、缩进、列表、字典和循环](basics/python.md)

**需要时回看**　[SSG](ssg.md)　·　[HTML](https://github.com/BuiltByChance/browser-dom-practice/blob/main/learn/html.md)

有两篇帮助内容，都要放标题、返回首页链接和统一样式。手写两个 HTML 文件完全可行。到了第两百篇，改一次导航就要同时改两百份文件。还希望每加一篇，首页自动出现新链接。可以把内容和重复的页面结构分开，发布前运行一段程序，把它们组合成最终文件。

这段程序就是一个小型的**静态站点生成器**。SSG 有时指「静态站点生成」这种做法，有时也指执行生成工作的工具。先自己做一个只懂纯文字的小工具，再读 Gatsby、Hugo 和 Jekyll 的配置和模板。

## 从一份输入预测输出目录

新建空文件夹，在里面新建 make_site.py。我们把内容先直接写成 Python 数据。第一列是地址中的英文名，第二列是标题，第三列是正文。

```python
from pathlib import Path
from html import escape

pages = [
    ("order", "下单", "先核对书名与数量。"),
    ("shipping", "配送", "满两本免运费。"),
]

out = Path("public")
out.mkdir(exist_ok=True)
links = []

for slug, title, body in pages:
    folder = out / slug
    folder.mkdir(exist_ok=True)
    page = (
        '<!doctype html><meta charset="utf-8">'
        '<a href="../">返回帮助</a>'
        f'<h1>{escape(title)}</h1>'
        f'<p>{escape(body)}</p>'
    )
    (folder / "index.html").write_text(page, encoding="utf-8")
    links.append(f'<li><a href="./{slug}/">{escape(title)}</a></li>')

home = '<!doctype html><meta charset="utf-8"><h1>帮助</h1>'
home += "<ul>" + "".join(links) + "</ul>"
(out / "index.html").write_text(home, encoding="utf-8")
print("生成了", len(pages) + 1, "页")
```

在同一目录运行 `python make_site.py`，再用文件管理器观察新出现的 public。预期有三个文件。

```text
public/
  index.html
  order/index.html
  shipping/index.html
```

## 按第一篇内容跟着循环走

`from pathlib import Path` 取出 Python 自带的路径工具。Path 把文字 public 表示成文件系统路径。`mkdir` 建目录，`exist_ok=True` 表示已经存在时不把这件事当成错误。`out / slug` 在这里是路径拼接，因为左边是 Path 对象。第一轮它指向 public 下面的 order。

方括号保存一份列表。里面的每一组圆括号是固定顺序的三个值。for 每轮把一组值分别交给 slug、title 和 body。这种一次取出多个值的写法叫拆包。带 f 前缀的字符串会把花括号里的计算结果放进去。escape 让标题和正文中的尖括号等按普通文字显示。这里的 slug 是我们自己写的两段固定英文名，真正接收外部文件名时还需校验路径与重名。

page 由四段相邻字符串拼成，给每篇提供一样的网页结构。这一部分就是最简单的模板。write_text 把结果按 UTF-8 保存。links.append 记下指向这篇文章的首页链接。`"".join(links)` 把所有列表项接起来，中间不另外加分隔文字。最后写出首页。

## 生成结束后再启动文件服务

```sh
python -m http.server 8373 --bind 127.0.0.1 --directory public
```

这里让服务器只提供 public 中的内容。打开 `http://127.0.0.1:8373/`。点「下单」，浏览器访问 /order/，文件服务读取这个目录里的 index.html。`../` 表示回到上一层，所以可以返回帮助。若上一节使用了同一端口，先按 Ctrl+C 结束旧服务。

把源码中的「满两本」改为「满三本」，单独刷新仍是旧内容。在另一个终端重新运行生成程序，刷新后才变。这是因为发请求的是浏览器，收请求的是静态文件服务，两者都不负责执行 make_site.py。

<details>
<summary>独立练习　加一条支付说明，又从输入删掉它。首页链接消失后，直接访问 /payment/ 一定是 404 吗？</summary>

在列表结束前添加 `("payment", "支付", "确认金额后再提交。"),`，重新生成应有 4 页。再移除那一行并生成。这个小工具只写本次知道的文件，没有清理旧目录，直接访问仍可能成功。试着将输出改成新的 `Path("public-v2")`，用新的输出目录启动文件服务再验证。正式交付应核对整份产物是否还带有已撤下的内容。

</details>

[Python 路径对象](https://docs.python.org/3/library/pathlib.html)　·　[HTML 文字转义](https://docs.python.org/3/library/html.html#html.escape)　·　[文件服务器](https://docs.python.org/3/library/http.server.html)

## 换个情况，自己判断

静态站点生成器读取两篇 Markdown 和一份布局模板，生成三个网页。只把源 Markdown 拷给普通静态文件服务器，能保证得到相同站点吗？

- **A**　能，因为浏览器原生理解所有模板变量
- **B**　能，只要文件夹名字叫 public
- **C**　不能，需要先执行生成步骤并部署生成物

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 布局、链接和目录页可能在构建时才出现。普通文件托管只会提供你部署上去的实际内容。

**如果你选了 A**　浏览器可以显示网页，却不会自动运行任意生成器的模板语言。

**如果你选了 B**　发布目录的名字只是约定，不会替你把输入转换成页面。

</details>

---

**继续动手**　[Gatsby 把页面组件和构建期查询变成静态文件](../practice/03-gatsby/README.md)　·　[独立完成一道变式](../practice/03-gatsby/README.md#try-f0901)

**原始资料**　[jekyllrb.com](https://jekyllrb.com/docs/)

[← 混合渲染模式](hybrid-rendering.md)　·　[专题目录](README.md)　·　[Gatsby →](gatsby.md)
