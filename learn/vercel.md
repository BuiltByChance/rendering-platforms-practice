# Vercel 上的预览已经是 B，为什么正式网址还是 A

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/06-host/README.md)　·　[独立练习](../practice/06-host/README.md#try-f0907)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[配置文件、缩进、环境变量与占位符](basics/config.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)

**需要时回看**　[静态资源托管](static-hosting.md)

给书店改了一句配送说明。开发者希望同事先看新文案，正式网站在确认前继续显示原内容。Vercel 可以为不同版本建立部署，让预览和实际提供给读者的生产环境分开。理解这件事，先区分**代码的版本、某次部署的结果、浏览器当前访问的地址**。

提交是一份代码变更记录。部署把某个版本在相应环境里准备成可以访问的结果。某个常用的域名可以先指向一份旧部署，以后再改为指向另一份。只看域名很难知道背后是哪一份文件。

## 在本机先模拟两份结果

将 `practice/06-host/public` 复制为两个并列目录 preview 与 production。打开 preview/index.html，把「构建 A」改成「构建 B」。保持另一份不变。用两个终端在它们共同的上级目录分别运行下列两行，每个终端只运行其中一行。

```sh
python -m http.server 8375 --bind 127.0.0.1 --directory production
python -m http.server 8376 --bind 127.0.0.1 --directory preview
```

浏览器打开 `http://127.0.0.1:8375/` 和 `http://127.0.0.1:8376/`，前者 A，后者 B。再分别核对 /order/ 和 /site.css。用 Ctrl+C 停止两个服务。本实验只演示独立结果能同时存在，端口号与真实平台的域名分配机制不同。

## 读懂 vercel.json 里到底有哪些路径

实际配套文件在 06-host 目录。它的核心部分如下，完整文件还包含配置格式说明。

```json
{
  "framework": null,
  "outputDirectory": "public",
  "headers": [
    {
      "source": "/site.css",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=60" }
      ]
    }
  ]
}
```

这是 JSON。双引号围住键与文字，null 表示此处没有特定的框架预设。outputDirectory 说明构建输出来自 public。source 指访问时匹配的 URL 路径，所以没有 public 这一层。两个 headers 所在层次不同。外层列出要匹配的路径规则，内层列出这一条规则要写哪些响应头。这里值里的 60 表示新鲜期秒数。

## 从一次预览走到一次正式验收

以下为可选的账号操作指引。配套实验只在本机验证目录和文件。使用自己有权限的独立测试项目，先核对公开范围与项目额度。

1. 导入练习仓库，将根目录指向包含上述配置的 06-host。对于这份现成静态文件，核对框架预设与输出目录，避免运行无关的构建脚本。准备初始 A 版本。
2. 在独立分支修改 public/index.html 为 B。检查项目的 Git 集成、分支和部署条件。找到该提交对应的 Preview 记录，打开它给出的访问地址，按前面三项检查。预览如果受保护，需要使用有访问权的账号。
3. 核对生产域名。若仍指向 A，这时两个结果可以同时为真。确认变更并满足项目发布规则后，再走生产分支发布，或在适用的项目中将已验收的部署提升到生产。
4. 上线后再次从生产地址检查提交、文案、二级路径和响应头。预览和生产如果使用不同的构建环境变量，先弄清哪些值在构建时就写进文件。把同一份产物改用另一地址，里面已经写好的文字不会自行重算。

如果必须恢复服务，先从部署记录找到可用的版本，使用项目提供且有权执行的回滚方式，或通过重建已知正确的提交恢复。之后补上源码修复。不要只记录一句「网页正常」，要能指出哪个版本、哪个地址、何时检查。

<details>
<summary>练习　同事拿着 B 的截图，你访问却看见 A，先向双方各收集哪两条信息？</summary>

先记录完整地址和对应部署的提交标识。在相同地址与版本的前提下，才进一步比较请求的资源地址、缓存与环境。若一人看 Preview，另一人看生产域名，给两个浏览器反复清缓存也不会让它们指向同一个部署。

</details>

[静态项目配置](https://vercel.com/docs/project-configuration/vercel-json)　·　[部署提升](https://vercel.com/docs/deployments/promoting-a-deployment)　·　[回滚生产部署](https://vercel.com/docs/deployments/rollback-production-deployment)

## 换个情况，自己判断

Vercel 的新预览地址显示 B，正式域名仍为 A。哪项证据能判断是否真的切到了生产版本？

- **A**　只检查开发者电脑里的源文件是否写着 B
- **B**　核对生产域名指向的部署与页面里的版本标记
- **C**　只要预览中出现 B，所有域名就已经切换

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 预览和生产可以同时保留不同的部署。要验证的是读者实际使用的域名及它收到的内容。

**如果你选了 A**　源文件可以和线上版本不同，不能据此推断正式流量落到哪个部署上。

**如果你选了 C**　预览成功不表示已经完成生产发布或域名指向变化。

</details>

---

**继续动手**　[同一份静态产物如何交给三种平台](../practice/06-host/README.md)　·　[独立完成一道变式](../practice/06-host/README.md#try-f0907)

**原始资料**　[vercel.com](https://vercel.com/docs/deployments/environments)

[← Netlify](netlify.md)　·　[专题目录](README.md)　·　[GitHub Pages →](github-pages.md)
