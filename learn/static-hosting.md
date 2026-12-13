# 静态资源托管为什么首页正常，二级页却没有样式

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/06-host/README.md)　·　[独立练习](../practice/06-host/README.md#try-f0905)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)

**需要时回看**　[静态站点生成器](static-generator.md)　·　[HTTP](https://github.com/BuiltByChance/web-protocols-review/blob/main/learn/http.md)

已经生成三份文件。让读者用网址取到它们，叫托管。静态托管按地址提供预先已有的文件。HTML 里仍然可以包含操作按钮的脚本，服务器处理这个请求时通常只需要找到对应文件并返回，不用在此刻运行你的页面生成程序。

这里最容易混淆的是四个名字。项目目录放源文件与工具设置。发布目录是交给托管平台的那一部分。网站根路径是浏览器访问这个站点的起点。当前页路径又决定了相对链接从哪里出发。

## 先在本机模拟一座站

复制 `practice/06-host`。这里已有现成产物，先不需要安装前端框架。

```text
06-host/
  netlify.toml
  vercel.json
  pages.example.yml
  public/
    index.html
    site.css
    order/
      index.html
```

在 06-host 的副本打开终端，运行下面的命令。需要 Python 3。--directory 选择提供文件的目录，--bind 将实验限制在本机。

```sh
python -m http.server 8376 --bind 127.0.0.1 --directory public
```

打开 `http://127.0.0.1:8376/`。文件服务将 public 的内容当作站点根目录。地址里不用再加一层 public。点击「下单步骤」进入 /order/，直接刷新这页也应该成功。最后点击「返回帮助」。

## 在两张页面上手算同一个 CSS 地址

首页中有下面两行。

```html
<link rel="stylesheet" href="./site.css">
<a href="./order/">下单步骤</a>
```

二级页中则是下面两行。

```html
<link rel="stylesheet" href="../site.css">
<a href="../">返回帮助</a>
```

link 请浏览器取一份样式，a 创建能点击的链接。`./` 从当前目录开始，`../` 退到上一级。在 /order/ 里查找 `./site.css` 会找成 /order/site.css，实际上样式在 /site.css，所以这里需要往上一级。

| 当前页面 | 写入 href | 浏览器请求的路径 |
| --- | --- | --- |
| `/` | `./site.css` | `/site.css` |
| `/order/` | `../site.css` | `/site.css` |
| `/manual/order/` | `../site.css` | `/manual/site.css` |
| `/manual/order/` | `/site.css` | `/site.css`，丢失站点前缀 |

在新开的终端或浏览器控制台中，用下面的表达式直接请 JavaScript 解析地址。若用终端，先输入 node 进入交互环境。

```js
const here = 'https://example.org/manual/order/';
console.log(new URL('../site.css', here).pathname);
console.log(new URL('./site.css', here).pathname);
console.log(new URL('/site.css', here).pathname);
```

URL 构造函数先接收想去的位置，再接收用于解析的基准地址。pathname 只取路径部分。这几行不用访问该网站就能检查路径。

## 复现一次失败

把二级页里的 `../site.css` 改成 `./site.css`，保存并刷新。在 Network 中查找 site.css。二级页文档仍返回 200，样式请求却可能是 404。还原后再次刷新，检查 Content-Type 是否表示 CSS。如果错把未知路径统一回退到首页，样式请求也可能显示 200，但内容是 HTML。要同时核对最终地址、状态和内容类型。

Windows PowerShell 中可以另开终端查看响应头。其他系统通常用 curl 代替 curl.exe。大写 I 请求头部信息。

```powershell
curl.exe -I http://127.0.0.1:8376/order/
curl.exe -I http://127.0.0.1:8376/site.css
curl.exe -I http://127.0.0.1:8376/absent/
```

预期依次是 HTML、CSS 和找不到的路径。静态发布前用这三种请求比只点首页更可靠。停止实验用 Ctrl+C。

<details>
<summary>判断题　访问首页看到文件列表，要再点 public 才看见网页，最可能是哪一层选错了？</summary>

先检查提供文件的根目录是否误选为 06-host，而非其中的 public。本练习首页需要 index.html 直接出现在发布目录根部。不要为补救路径把整个工程以及无关配置都公开，应该纠正交付目录。

</details>

[相对地址如何解析](https://developer.mozilla.org/en-US/docs/Web/API/URL_API/Resolving_relative_references)　·　[本机文件服务](https://docs.python.org/3/library/http.server.html)

## 换个情况，自己判断

站点 /index.html 和 /help/index.html 都写 href="style.css"，实际只有 /style.css。为什么第二页缺样式？

- **A**　第二页请求的是 /help/style.css
- **B**　两个页面都固定从电脑桌面找 style.css
- **C**　同一份 CSS 不能被两个页面引用

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 没有前导斜杠的普通相对路径会按当前文档目录解析。要按部署位置写正确的相对或基准路径。

**如果你选了 B**　这里使用站点 URL，路径依据文档地址而非读者的工作目录。

**如果你选了 C**　两页可以共享样式文件，只需请求到相同的正确资源。

</details>

---

**继续动手**　[同一份静态产物如何交给三种平台](../practice/06-host/README.md)　·　[独立完成一道变式](../practice/06-host/README.md#try-f0905)

**原始资料**　[GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

[← Jekyll](jekyll.md)　·　[专题目录](README.md)　·　[Netlify →](netlify.md)
