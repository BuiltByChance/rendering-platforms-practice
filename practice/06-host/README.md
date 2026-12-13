# 06　同一份静态产物如何交给三种平台

[← 上一章](../05-jekyll/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-06)　·　[下一章 →](../07-native/README.md)

**验收目标**　能选对构建根目录与发布目录，预览、验收、切换版本并还原站点。

**部分实测**　本机检查两级目录、资源响应、404 与配置格式。云端账号、站点、计费及回滚步骤留给各自的练习项目

<details>
<summary>本章文件 · 6 份</summary>

- [netlify.toml](netlify.toml)
- [pages.example.yml](pages.example.yml)
- [public/index.html](public/index.html)
- [public/order/index.html](public/order/index.html)
- [public/site.css](public/site.css)
- [vercel.json](vercel.json)

</details>

<a id="learn-f0905"></a>

**先读懂这一步**　[静态资源托管](../../learn/static-hosting.md)

<details>
<summary>先修回顾与原始资料 · 静态资源托管</summary>

**静态资源托管（Static Hosting）**　静态托管按路径分发已经生成的 HTML、脚本、样式和图片。托管平台也可能提供构建服务，但生成产物与对外提供文件是两个环节。

[GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)　·　[独立练习](#try-f0905)

</details>

本章提供 [首页](public/index.html)、[二级页](public/order/index.html) 和 [样式](public/site.css)。先进入本章运行 `python -m http.server 8376 --bind 127.0.0.1 --directory public`，访问 `http://127.0.0.1:8376/`，点进二级页并刷新。再用另一个终端检查路径。

```sh
curl -I http://127.0.0.1:8376/order/
curl -I http://127.0.0.1:8376/site.css
curl -I http://127.0.0.1:8376/absent/
```

预期 HTML、CSS 均为 200 且媒体类型匹配，未知路径为 404。静态资源托管按路径提供文件。二级页使用 ../site.css，适用于域名根和项目子路径。只有前端路由站点才考虑按需回退到入口文件。把不存在的脚本也重写成 HTML 会造成难定位的 MIME 错误。

以下任选一种。只在自己有权发布的独立演示项目操作，先核对公开范围、访问控制、额度与费用。下文把本章文件夹当成独立项目根，public 是唯一可发布目录。直接导入整套笔记会选错目录。

## Netlify 按产物目录发布

<a id="learn-f0906"></a>

**先读懂这一步**　[Netlify](../../learn/netlify.md)

<details>
<summary>先修回顾与原始资料 · Netlify</summary>

**Netlify**　Netlify 可以发布构建目录，并通过重写规则让特定请求获得不同路径的内容，同时保留用户在地址栏看到的原路径。

[docs.netlify.com](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/)　·　[独立练习](#try-f0906)

</details>

**[netlify.toml](netlify.toml)**

```toml
[build]
  publish = "public"

[[headers]]
  for = "/site.css"
  [headers.values]
    Cache-Control = "public, max-age=60"
```

1. 最短路径是手动部署，把 public 文件夹拖入 Netlify 的手动部署区。直接上传文件不会替你构建，项目根目录的 TOML 也不在上传目录中。
2. 要试上面的响应头，改用连接 Git 的项目，把本章设为根目录并保留 netlify.toml。无需执行构建命令。核对最终的 publish 目录，先到预览或独立部署 URL 验证。
3. 在部署详情核对正确提交。检查首页「构建 A」、二级页和 `curl -I` 的 CSS 响应头。提交 B 后若需恢复，可在部署记录选择先前成功版本重新发布，同时修正源码以免后续自动构建再次覆盖。

[部署方式](https://docs.netlify.com/deploy/create-deploys/) · [配置文件](https://docs.netlify.com/build/configure-builds/file-based-configuration/)

## Vercel 区分预览和生产

<a id="learn-f0907"></a>

**先读懂这一步**　[Vercel](../../learn/vercel.md)

<details>
<summary>先修回顾与原始资料 · Vercel</summary>

**Vercel**　Vercel 将开发、预览和生产环境区分开来，可为代码变更建立单独的预览部署，供团队在进入正式环境前验证页面。

[vercel.com](https://vercel.com/docs/deployments/environments)　·　[独立练习](#try-f0907)

</details>

**[vercel.json](vercel.json)**

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": null,
  "outputDirectory": "public",
  "headers": [
    {
      "source": "/site.css",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=60"
        }
      ]
    }
  ]
}
```

导入练习项目，根目录指向本章，使用 Other 静态配置，避免从相邻目录推断出 Node 构建命令。确认输出为 public。用独立分支把文案改成 B，检查预览 URL 和响应头。若预览需要登录，用获授权的浏览器网络面板查看。通过验收后再将合适的部署提升为生产版本，核对生产域名对应的提交和环境。若预览与生产有不同构建变量，优先在目标环境重新构建。需要恢复时，可使用可用的回滚功能或对变更做 revert，重新部署此前内容。

[静态配置](https://vercel.com/docs/project-configuration/vercel-json) · [部署提升](https://vercel.com/docs/deployments/promoting-a-deployment)

## GitHub Pages 从明确的制品部署

<a id="learn-f0908"></a>

**先读懂这一步**　[GitHub Pages](../../learn/github-pages.md)

<details>
<summary>先修回顾与原始资料 · GitHub Pages</summary>

**GitHub Pages**　GitHub Pages 从仓库中的内容或工作流生成的静态产物发布站点。默认项目站点的地址通常带有仓库名这一层路径。

[GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)　·　[独立练习](#try-f0908)

</details>

**[pages.example.yml](pages.example.yml)**

```yaml
name: Publish the help demo
on:
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: false
jobs:
  publish:
    environment: github-pages
    runs-on: ubuntu-latest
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

该文件在笔记仓库中不会自动执行。实验时在自己的独立测试仓库保留 public 目录，进入 Settings → Pages，Source 选 GitHub Actions。把示例置于默认分支的 `.github/workflows/pages.yml`，再从 Actions 手动运行。若在整套项目中复用，path 要改为 `practice/06-host/public`。只给部署工作流所需的读取、Pages 写入和 OIDC 权限。启用环境保护时需满足相应审核规则。

上传动作打包的是目录内容，解压后根部应有 index.html。打开 Pages 返回的站点地址，项目站通常自带仓库名路径前缀。二级页若变成域名根路径，查看链接是否手写成以 / 开头。要恢复时可在默认分支撤销错误提交并重跑，保留完整版本历史。

[自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [选择发布源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 验收题

生产首页已是 B，二级页仍无样式。写出三项能区分发布目录、路径拼接和缓存的证据。

<details>
<summary>对照</summary>

先检查本次制品根部的 site.css 和 order/index.html，再检查浏览器请求的完整 URL 与响应 Content-Type。若资源路径正确但样式旧，对比源码哈希、缓存头和禁用缓存后的响应。先恢复一致产物，再考虑给静态资源加内容指纹。不要因为首页 200 就判定整站可用。

</details>

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0905"></a>

### 静态资源托管（Static Hosting）

本地只提供 public，模拟在 /manual/ 下托管。写一份上线后最小抽检清单。

<details>
<summary>核对做法与结果</summary>

直接访问首页、深链、CSS 和不存在的路径。核对内容、MIME、相对路径与缓存头。保留已验证的上一份产物，记录当前和回退后的版本标识。

[回看讲解](#learn-f0905)

</details>

<a id="try-f0906"></a>

### Netlify

给 Netlify 指定这个子项目所在的位置，使发布目录包含 order/index.html。

<details>
<summary>核对做法与结果</summary>

站点基目录取 practice/06-host，发布 public。先查生成目录，再在预览域验证 /order/ 和 /site.css 的响应头。若出现双重 public 路径，检查路径是相对哪个目录解析的。

[回看讲解](#learn-f0906)

</details>

<a id="try-f0907"></a>

### Vercel

在 Vercel 区分项目根目录、Output Directory 与生产域名。预览成功后还需检查什么？

<details>
<summary>核对做法与结果</summary>

根目录应能读到 vercel.json，产物目录为 public。预览和生产分别核对相同路径的正文、样式、缓存和版本，保留可回退的旧部署。本地静态服务只能证明文件布局。

[回看讲解](#learn-f0907)

</details>

<a id="try-f0908"></a>

### GitHub Pages

假设项目站点发布在 /books/ 下，找出把 CSS 写成 /site.css 时的错误。

<details>
<summary>核对做法与结果</summary>

浏览器会从域名根取资源。按子路径生成或使用正确层级的相对链接，Pages 制品根应直接有 index.html。检查示例工作流的上传路径与 Pages 来源配置。

[回看讲解](#learn-f0908)

</details>

---

[← 上一章](../05-jekyll/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-06)　·　[下一章 →](../07-native/README.md)
