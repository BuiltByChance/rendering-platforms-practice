# Netlify 怎样从项目文件夹中挑出真正要公开的那三份文件

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/06-host/README.md)　·　[独立练习](../practice/06-host/README.md#try-f0906)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)　·　[配置文件、缩进、环境变量与占位符](basics/config.md)

**需要时回看**　[静态资源托管](static-hosting.md)

手上有一份 HTML 帮助站，也有构建脚本、项目说明和配置。想让读者只拿到 public 里的首页、样式和下单说明。Netlify 可以接收已经准备好的文件，也可以连接 Git，在提交发生变化时按项目的构建设置准备一次部署。部署是把某个版本的可访问内容交给托管平台。

本章先把输入缩到 `practice/06-host` 的副本。以下使用本机演示及可选的账号操作说明。公开部署前只在有权操作的独立练习项目核对内容与平台范围。配套笔记仓库本身不会替读者启动这些部署。

## 先确定从哪一层开始算路径

在 06-host 目录运行 `python -m http.server 8376 --bind 127.0.0.1 --directory public`。打开 `http://127.0.0.1:8376/`，能看到「构建 A」。再访问 /order/ 并刷新。这个本机过程确认 public 中的文件能独立工作。它不会去读 Netlify 配置。

打开项目根目录里的 netlify.toml。最重要的几行如下。

```toml
[build]
  publish = "public"

[[headers]]
  for = "/site.css"
  [headers.values]
    Cache-Control = "public, max-age=60"
```

`[build]` 是一组构建设置。publish 指向输出目录，路径以项目的构建基准目录为参照。这里假设 06-host 就是这个项目的根。public 已经有成品，不需要再跑一遍 npm。如果连接的是上级大仓库，先正确选择项目的基准目录和配置文件位置，避免把根目录下另一个 public 当作这里的文件。

`[[headers]]` 声明一条响应头规则。双方括号说明同类规则可以有多组。for 是浏览器请求中的路径，所以写 `/site.css`。`[headers.values]` 规定这个路径要带的响应头。Cache-Control 中的 public 说明这类公开资源允许共享缓存，max-age=60 用秒表示新鲜期。和上面同名的 public 文件夹恰好拼写相同，含义不同。

## 选一种路径练习

**手动发布准备好的目录。** 在独立练习站点使用 Netlify 的手动部署入口，交出包含 index.html 的 public 文件夹。拖入现成文件的流程不会在原项目根目录替你运行构建。本例 netlify.toml 在 public 的外面，不能据此假定这份项目配置也随目录被读取。

**让平台从 Git 读取项目。** 在有权限的练习仓库连接一个项目，核对基准目录、配置路径和最终发布目录。此例无额外构建命令，发布目录为 public。先检查部署记录显示的是预期提交，再查看该次部署的网址。若平台启用预览权限，使用获授权的浏览器进入。

不确定该选哪条路时，先回答「我只要传成品，还是也要让平台读这份配置并跟踪后续提交」。要验证上面的 TOML 规则，使用明确能读取 netlify.toml 的项目配置方式。

## 验收一次 A 到 B

1. 在当前部署地址确认首页写 A，直接请求 /order/ 仍能打开。展开 Network 里 site.css 的响应头。若预期由 TOML 配置缓存，核对规则是否生效。
2. 在 public/index.html 把 A 改成 B，按原先方式发起另一份练习部署。比较两个部署记录中的版本、时间和各自内容。只改本机文件不会改变远端。
3. 若新版本不合格，先找到此前成功版本。平台提供相应选项的情况下，可以重新发布已知可用的部署，恢复访问后还要让源文件与期望版本一致，防止下一次自动构建又带回错误。

若首页正常、二级页直接刷新 404，先看产物中是否真的有 order/index.html。本站每个页面有自己的文件，不需要把所有未知路径都重写到首页。若样式返回 200 却是 HTML，就要检查错误的回退规则。

<details>
<summary>排查　只拖了 public，站点是新的，为什么仍然没有预期的 Cache-Control？</summary>

确认哪次部署实际承载这个地址。然后看部署方式能否读取放在 public 之外的 netlify.toml。若没有读到，改根目录的配置再拖同一个 public，行为不会因此变化。本地 Python 的响应头也无法验证平台配置。要比较的是实际部署后 /site.css 的响应。

</details>

[部署方式](https://docs.netlify.com/deploy/create-deploys/)　·　[按文件配置构建](https://docs.netlify.com/build/configure-builds/file-based-configuration/)　·　[响应头配置](https://docs.netlify.com/manage/routing/headers/)

## 换个情况，自己判断

Netlify 示例中 public 包含 index.html、样式和帮助页，上层另有构建脚本与笔记。要只发布访问者需要的文件，关键设置是什么？

- **A**　把仓库最外层一律设为发布目录
- **B**　只在 README 中声明哪些文件可看
- **C**　核对构建结果并把发布目录指向 public

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 部署要从实际生成的可公开文件中取内容。先列清目录可以避免将项目内部文件一并提供给访客。

**如果你选了 A**　这样可能多发布无关文件，还可能找不到期望的首页层级。

**如果你选了 B**　说明文字不会替平台配置发布范围。

</details>

---

**继续动手**　[同一份静态产物如何交给三种平台](../practice/06-host/README.md)　·　[独立完成一道变式](../practice/06-host/README.md#try-f0906)

**原始资料**　[docs.netlify.com](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/)

[← 静态资源托管](static-hosting.md)　·　[专题目录](README.md)　·　[Vercel →](vercel.md)
