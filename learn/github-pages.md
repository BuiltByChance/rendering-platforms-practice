# GitHub Pages 为什么提交了网页，打开仓库却看到说明文件

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/06-host/README.md)　·　[独立练习](../practice/06-host/README.md#try-f0908)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[配置文件、缩进、环境变量与占位符](basics/config.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)

**需要时回看**　[静态资源托管](static-hosting.md)

GitHub 仓库保存文件和修改记录，仓库首页通常展示 README。GitHub Pages 则把选定的静态内容放到一个站点地址。上传了 HTML、能够在仓库中阅读它的源代码、已经能从网站网址浏览，是三个不同状态。

这一章用两个 HTML 和一份 CSS 认识一次交付。以下平台步骤供有权管理独立练习仓库的人使用。笔记仓库中提供的是示例文件，阅读或下载它不会运行部署。

## 不动平台，先在本机模拟项目网址

一个 GitHub Pages 项目站点的默认地址常像 `https://owner.github.io/manual/`。这里 owner 是占位的账号名，manual 是示意仓库名。别把这两个词当作你自己的网址。根路径下的账号站点和使用自定义域名的站点可能有别的结构。

新建一份空的练习目录，里面建一个 manual 文件夹。把 `practice/06-host/public` **里面的内容**复制进去。确认是 manual/index.html、manual/site.css、manual/order/index.html。站在 manual 的上一级，执行以下命令。

```sh
python -m http.server 8376 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8376/manual/`。点击进入下单步骤，再刷新。二级页引用 `../site.css`，所以实际请求是 /manual/site.css。把这条引用暂时改成 `/site.css` 会请求域名的根目录，样式丢失。改回后停止服务。这次模拟专门验证站点子路径。

## 选定交给平台的内容

GitHub Pages 可以从指定分支的受支持目录发布，也可以通过 GitHub Actions 交付构建结果。配套 public 是我们自己命名的产物目录。这里展开的是用 Actions 明确挑出它的方式。

工作流是写在仓库中的一份自动执行说明。一次运行可以有多个任务，每个任务又有若干步骤。任务间或步骤间要传递的那份打包文件常叫制品，英文 artifact。打开 `practice/06-host/pages.example.yml`。它的完整版本有触发方式、权限和一个发布任务。先从下面这个片段看起。

```yaml
steps:
  - uses: actions/checkout@v4
    with:
      persist-credentials: false
  - uses: actions/configure-pages@v5
  - uses: actions/upload-pages-artifact@v3
    with:
      path: public
  - uses: actions/deploy-pages@v5
```

`steps` 下面的短横线开始一个步骤。uses 说明要调用哪一个已经做好的动作，@ 后是它的版本引用。with 给它提供输入。缩进说明 path 属于打包动作。这个片段依赖外层任务，不能单独拿来作为完整工作流。

| 依次执行 | 这一步在做什么 | 出错时先检查 |
| --- | --- | --- |
| checkout | 把指定版本的文件交给任务使用 | 运行的是哪次提交 |
| configure-pages | 准备 Pages 所需配置 | 仓库 Pages 来源与项目设置 |
| upload-pages-artifact | 选择一个目录，把内容打包并上传 | path 从哪个目录开始，根部有没有 index.html |
| deploy-pages | 请求将已准备的制品发布到站点 | 任务状态、环境审批与站点返回的地址 |

完整文件的 `workflow_dispatch` 表示允许从 Actions 界面手动发起。`permissions` 声明所需权限，读取仓库、写入 Pages 和获取身份令牌分别有不同用途。凭证由运行环境按权限处理。不要把个人令牌写进这份 YAML。

## 在自己的独立测试项目中复现

1. 按最简单结构把 public 放在测试仓库根目录，检查里面只有打算对外提供的文件。不要把练习中其他项目的源目录一并公开。
2. 在仓库设置里的 Pages 选择 GitHub Actions 为来源。将配套**完整**示例复制为 `.github/workflows/pages.yml`，放到测试仓库默认分支。若仍保留整个目录层级，输入 path 必须相应写为 `practice/06-host/public`。
3. 到 Actions 找到这份工作流，手动发起并等待部署步骤完成。有环境审批时按项目规则处理。检查实际的 Pages 网址，分别打开首页、下单页和 CSS，再直接刷新下单页。
4. 要验证更新，在测试分支或项目约定的提交里将 A 改成 B，流程仍使用手动触发时要再次运行。若需要恢复，提交撤销改动的版本并重新部署，核对生产站点读到哪个版本。

<details>
<summary>排查　所有步骤都是绿色，打开网站却要在地址后再加 public/ 才能看到首页，先检查哪一项？</summary>

多半是多打包了一层目录。先打开制品的目录清单。预期根部直接出现 index.html、site.css 与 order 文件夹。若实际只有 public 目录，把上传步骤的 path 指向它，再检查站点链接前缀。任务成功表示步骤完成，页面能否按期待访问仍需从站点地址验收。

</details>

[Pages 发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)　·　[自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)　·　[手动触发](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)

## 换个情况，自己判断

GitHub 上能打开仓库里的 index.html 源代码，访问仓库首页仍然看到 README。想确认 Pages 是否已发布，应该查哪里？

- **A**　看 Pages 发布来源、部署结果及站点地址
- **B**　只确认 commit 成功就能断定 Pages 地址已经可用
- **C**　删除 README 后仓库地址自然变成站点

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 仓库网页负责展示代码和说明，静态站点有自己的发布过程和网址。两者可以并存。

**如果你选了 B**　提交只证明版本已经被保存。发布来源、构建和上线还可能有各自的状态。

**如果你选了 C**　删除说明不等于运行部署，仓库地址仍然用来浏览项目。

</details>

---

**继续动手**　[同一份静态产物如何交给三种平台](../practice/06-host/README.md)　·　[独立完成一道变式](../practice/06-host/README.md#try-f0908)

**原始资料**　[GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

[← Vercel](vercel.md)　·　[专题目录](README.md)　·　[前端跨平台 →](cross-platform.md)
