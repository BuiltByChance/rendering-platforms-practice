# 页面渲染、发布与跨端开发 · 自测

[回到专题首页](../README.md)　·　[按词找练习](index.md)

先回答，再展开核对。能解释原理后，回到对应小节，改动一个输入或条件，预测并检查结果。

[改错挑战 · 部署到子目录以后，为什么只有详情页丢了样式](challenge/README.md)

<a id="quiz-01"></a>

## [01　Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成](01-next/README.md)

**1**　为什么路由和部署方式可能比组件语法更能影响元框架选型？

<details>
<summary>展开核对</summary>

**[元框架（Meta-Framework）](01-next/README.md#learn-f0801)**　元框架建立在界面库或框架之上，为路由、数据获取、页面渲染、构建与部署提供组合方案。开发者可以围绕页面组织业务。

做文章站时，底层组件负责正文和评论外观，元框架负责把文章地址映射到页面并决定何时读取内容。

部分能力依赖服务端运行环境。若发布目标只支持静态文件，选型时就要检查哪些功能可以导出。

[用具体任务验证](01-next/README.md#try-f0801)

</details>

**2**　为什么声明了客户端组件，首次渲染时直接读取 window 仍可能失败？

<details>
<summary>展开核对</summary>

**[Next.js（React）](01-next/README.md#learn-f0802)**　Next.js 的 App Router 默认用服务端组件组织页面和布局。需要状态、事件和浏览器能力的部分，可通过 `'use client'` 划定客户端模块边界。

服务端读取商品介绍，把可序列化的商品编号传给收藏按钮。只有按钮等交互部分需要在客户端处理点击。

客户端组件也能参与首次 HTML 预渲染。依赖 `window` 的初始化要考虑实际执行时机。

[用具体任务验证](01-next/README.md#try-f0802)

</details>

**3**　为什么公开产品目录和个人订单页不宜直接共用同一个缓存策略？

<details>
<summary>展开核对</summary>

**[混合渲染模式（Hybrid Rendering）](01-next/README.md#learn-f0804)**　混合渲染允许同一应用为不同路由或区域选择生成时机和缓存方式。关键条件是数据新鲜度、共享范围与交互需求。

在 Nuxt 中可通过 `routeRules` 让帮助页预渲染，并让内部工具页采用客户端渲染，公开目录则根据更新频率配置缓存。

对访客可共享的页面和依赖登录身份的页面要分别设计缓存。还应确认部署环境支持所选策略。

[用具体任务验证](01-next/README.md#try-f0804)

</details>

**4**　作者已修正文稿，为什么读者刷新静态帮助页仍看到原文？

<details>
<summary>展开核对</summary>

**[SSG（Static Site Generation，静态站点生成）](01-next/README.md#learn-f0807)**　静态站点生成把页面生成工作提前到构建阶段。构建得到的 HTML 能被重复分发，适合内容相对稳定且可公开共享的页面。

帮助中心在构建时生成每篇说明。读者打开页面时可直接获取静态文件，搜索和反馈按钮仍能通过脚本工作。

内容源修改后，已发布的静态 HTML 不会自行同步。需要重新构建部署，或另行引入更新机制。

[用具体任务验证](01-next/README.md#try-f0807)

</details>

**5**　服务端执行了取数逻辑，为什么仍要审查传给页面的字段？

<details>
<summary>展开核对</summary>

**[SSR（Server-Side Rendering，服务端渲染）](01-next/README.md#learn-f0806)**　服务端渲染按请求生成页面 HTML，可以结合本次请求的上下文取数。浏览器收到内容后，仍可下载脚本接管后续交互。

在 Next.js 的 Pages Router 中，`getServerSideProps` 可在每次请求时读取当次数据，再将页面结果返回给浏览器。

服务端查询较慢会拖长响应等待。传给页面的属性可能出现在浏览器里，敏感信息应留在服务端。

[用具体任务验证](01-next/README.md#try-f0806)

</details>

**6**　第 61 秒才有首位访问者，为什么他仍可能读到旧内容？

<details>
<summary>展开核对</summary>

**[ISR（Incremental Static Regeneration，增量静态再生成）](01-next/README.md#learn-f0808)**　增量静态再生成允许已缓存的页面在上线后按规则重新生成，减少每次内容变化都重建整个站点的开销。

以 Next.js 的按时间再验证为例，设为 60 秒后，过期后的首次访问仍可获得旧页，同时触发后台再生成。成功后后续访问才看到新页。

时间间隔没有保证页面准时刷新。没有请求或生成失败时，旧版本可能保留更久。

[用具体任务验证](01-next/README.md#try-f0808)

</details>

**7**　项目导出成静态文件后，为何动态提交接口还需要独立的运行环境？

<details>
<summary>展开核对</summary>

**[API 路由（API Routes）](01-next/README.md#learn-f0809)**　API 路由把特定路径和 HTTP 方法映射到服务端处理函数，可在同一工程内提供数据响应。处理函数负责校验请求、授权和返回结果。

Next.js 的 Pages Router 可用 `pages/api/items.ts`，App Router 可用 `app/api/items/route.ts` 导出 `GET`，二者是不同路由体系中的示例。

客户端可直接请求公开地址。动态处理依赖能执行服务端代码的环境，纯静态托管不能按请求替它执行。

[用具体任务验证](01-next/README.md#try-f0809)

</details>

<a id="quiz-02"></a>

## [02　Nuxt 把服务端页面、纯客户端工作台和静态帮助放在一起](02-nuxt/README.md)

**8**　页面明明已经显示出来，为什么按钮还需要等片刻才响应？

<details>
<summary>展开核对</summary>

**[Nuxt.js（Nuxt，Vue）](02-nuxt/README.md#learn-f0803)**　Nuxt 基于 Vue，提供文件路由、数据获取和通用渲染。服务端先生成 HTML，浏览器再执行相应代码以接管交互，这一步称为水合。

文章标题可随首个响应到达，按钮则在客户端接管后响应点击。读取本地存储等操作可安排在挂载后执行。

若两端首次输出依赖不同的随机值或时间，可能出现水合不一致。可把首屏需要的数据传给客户端复用。

[用具体任务验证](02-nuxt/README.md#try-f0803)

</details>

**9**　为什么浏览器已收到成功的页面响应，用户却还在等待正文？

<details>
<summary>展开核对</summary>

**[CSR（Client-Side Rendering，客户端渲染）](02-nuxt/README.md#learn-f0805)**　客户端渲染把主要界面的生成交给浏览器。浏览器先取得网页入口和必要脚本，再获取数据并更新 DOM。

后台报表先显示骨架，数据返回后才绘制图表。切换筛选条件可以只更新对应区域，不必重新加载整个文档。

首屏内容可能依赖多次下载与脚本执行。可检查初始 HTML 中是否已有正文，并提供加载、失败和空结果状态。

[用具体任务验证](02-nuxt/README.md#try-f0805)

</details>

<a id="quiz-03"></a>

## [03　Gatsby 把页面组件和构建期查询变成静态文件](03-gatsby/README.md)

**10**　哪些工作适合提前构建，哪些必须留到访客打开页面以后？

<details>
<summary>展开核对</summary>

**[静态站点生成器（Static Site Generator）](03-gatsby/README.md#learn-f0901)**　静态站点生成器在构建时读取内容和模板，产出可由文件服务器分发的 HTML 与其他资源。SSG 描述生成策略，生成器负责实现它。

三篇 Markdown 文章套用一个布局模板，构建后可得到三份文章页以及按发布日期排列的索引页。

生成器能够预先写好页面。需要实时查询的内容，还要通过浏览器请求或额外的服务端能力实现。

[用具体任务验证](03-gatsby/README.md#try-f0901)

</details>

**11**　为什么把所有文章都改成延迟生成后，不能只检查构建耗时？

<details>
<summary>展开核对</summary>

**[Gatsby](03-gatsby/README.md#learn-f0902)**　Gatsby 基于 React，默认可在构建期预渲染页面，再由浏览器接管交互。它也提供延迟静态生成与服务端渲染等选项。

把热门文章预先构建好，冷门归档用延迟静态生成，等到有人首次访问某篇文章时再生成对应页面。

推迟生成可以缩短首次构建，但会让部分工作移到访问阶段，部署平台也需具备相应能力。

[用具体任务验证](03-gatsby/README.md#try-f0902)

</details>

<a id="quiz-04"></a>

## [04　Hugo 用两套模板生成带目录的帮助站](04-hugo/README.md)

**12**　为什么本地预览能读到的文章，在默认构建目录里找不到？

<details>
<summary>展开核对</summary>

**[Hugo](04-hugo/README.md#learn-f0903)**　Hugo 以内容文件、布局模板和站点配置为输入，适合组织文档、博客与分类页，提供本地预览和正式构建命令。

将文章标记为草稿，用 `hugo server -D` 预览，再执行默认的 `hugo` 构建，草稿通常不会出现在正式产物里。

本地预览参数可能包含额外内容。部署前先看输出目录，检查草稿状态、发布时间和目标路径。

[用具体任务验证](04-hugo/README.md#try-f0903)

</details>

<a id="quiz-05"></a>

## [05　Jekyll 从带日期的 Markdown 生成更新记录](05-jekyll/README.md)

**13**　同一布局如何为每篇文章显示不同标题，标题又应写在哪里？

<details>
<summary>展开核对</summary>

**[Jekyll](05-jekyll/README.md#learn-f0904)**　Jekyll 用布局、模板与内容文件生成静态网页。文件开头由分隔线包围的 YAML 块称为 Front Matter，用于声明页面元数据。

文章头部指定 `layout: post` 与 `title: 入门`，布局就能从页面变量中取得标题，将正文放入共享外观中。

元数据块要放在文件开头，并遵守 YAML 的格式约定。模板未生效时，先确认文件被正确识别和处理。

[用具体任务验证](05-jekyll/README.md#try-f0904)

</details>

<a id="quiz-06"></a>

## [06　同一份静态产物如何交给三种平台](06-host/README.md)

**14**　首页文本正常，却同时缺少样式和交互，先检查哪个部署环节？

<details>
<summary>展开核对</summary>

**[静态资源托管（Static Hosting）](06-host/README.md#learn-f0905)**　静态托管按路径分发已经生成的 HTML、脚本、样式和图片。托管平台也可能提供构建服务，但生成产物与对外提供文件是两个环节。

生成目录包含 `index.html` 和 `assets/`。若只发布了 HTML，浏览器可能显示正文却找不到样式和交互代码。

静态文件可以请求其他服务，但不能自行执行服务端代码。还要确认发布目录与网页引用的路径一致。

[用具体任务验证](06-host/README.md#try-f0905)

</details>

**15**　为什么单页应用内部跳转正常，刷新同一地址却可能返回 404？

<details>
<summary>展开核对</summary>

**[Netlify](06-host/README.md#learn-f0906)**　Netlify 可以发布构建目录，并通过重写规则让特定请求获得不同路径的内容，同时保留用户在地址栏看到的原路径。

使用浏览器历史路由的单页应用，可在 `_redirects` 末尾写 `/* /index.html 200`，让直接访问的内页交给前端路由解析。

过宽的回退规则可能把资源错误也变成 HTML 响应。应优先处理接口和特殊路径，并核对响应内容类型。

[用具体任务验证](06-host/README.md#try-f0906)

</details>

**16**　为什么同一版代码在预览地址能登录，切到正式域名却可能失败？

<details>
<summary>展开核对</summary>

**[Vercel](06-host/README.md#learn-f0907)**　Vercel 将开发、预览和生产环境区分开来，可为代码变更建立单独的预览部署，供团队在进入正式环境前验证页面。

修改导航后，用预览地址测试深层链接和资源加载，核对它访问的是测试数据，再发布到正式域名。

预览与生产的环境变量、域名和回调地址可能不同。预览通过后仍需验证与正式环境相关的配置。

[用具体任务验证](06-host/README.md#try-f0907)

</details>

**17**　本地根路径访问正常，项目站点却丢失样式，怎样从请求地址判断原因？

<details>
<summary>展开核对</summary>

**[GitHub Pages](06-host/README.md#learn-f0908)**　GitHub Pages 从仓库中的内容或工作流生成的静态产物发布站点。默认项目站点的地址通常带有仓库名这一层路径。

项目发布在 `https://owner.github.io/guide/` 时，`/style.css` 会指向域名根目录，`/guide/style.css` 才指向项目目录。

部署到子路径时要正确设置站点基准路径。若使用自定义域名，路径规则可能随之改变。

[用具体任务验证](06-host/README.md#try-f0908)

</details>

<a id="quiz-07"></a>

## [07　React Native 用同一组件实现带上限的移动书单](07-native/README.md)

**18**　跨平台商城里，为什么价格计算通常比文件选择器更适合复用？

<details>
<summary>展开核对</summary>

**[前端跨平台（Cross-Platform Development）](07-native/README.md#learn-f0909)**　跨平台开发让多种终端共享部分代码和设计，同时在设备能力、输入方式、导航习惯与可访问性上保留必要差异。

商品价格计算可以完全复用，文件选择或导航栏则可按平台拆分实现，并通过统一接口提供给上层页面。

追求所有界面代码完全一致，可能增加平台判断并损害体验。应按行为和维护成本划分共享边界。

[用具体任务验证](07-native/README.md#try-f0909)

</details>

**19**　为什么能复用 React 状态逻辑，却不能把所有 div 标签原样搬到手机应用？

<details>
<summary>展开核对</summary>

**[React Native](07-native/README.md#learn-f0910)**　React Native 用 React 描述界面，通过平台原生组件展示视图、文字和交互。平台间可共享组件逻辑及部分界面代码。

用 `View` 承载布局，用 `Text` 显示商品名。业务逻辑可沿用已有函数，展示层则按原生组件能力组织。

现成网页组件若直接依赖 DOM 或浏览器样式系统，通常需要重写或通过适配层处理。

[用具体任务验证](07-native/README.md#try-f0910)

</details>

<a id="quiz-08"></a>

## [08　Flutter Web 创建书单、测试交互并交付浏览器产物](08-flutter/README.md)

**20**　同是跨平台需求，为什么绘图工具和博客可能选用不同的实现？

<details>
<summary>展开核对</summary>

**[Flutter Web](08-flutter/README.md#learn-f0911)**　Flutter Web 把使用 Dart 与 Flutter 编写的界面部署到浏览器，适合重用已有应用的组件和交互逻辑。

已有移动端绘图工具可以试做网页版，重点检查键鼠操作、窗口缩放、键盘焦点和浏览器中的加载体验。

长篇文章、需要文档流的内容站应评估原生网页方案。还要核对移动端依赖的插件是否有 Web 实现。

[用具体任务验证](08-flutter/README.md#try-f0911)

</details>
