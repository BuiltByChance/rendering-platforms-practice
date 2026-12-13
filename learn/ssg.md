# SSG 静态站点生成，把哪一次计算提前了

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-next/README.md)　·　[独立练习](../practice/01-next/README.md#try-f0807)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)

**需要时回看**　[Next.js](nextjs.md)

配送说明几个月才改一次，每天却被打开许多次。可以把「组合书名、运费规则、标题和导航，得到网页」提前到发布前做一次。读者来时直接拿已准备好的版本。这就是 SSG，Static Site Generation。

先将三件事分开。编辑源文件的人在写内容。执行构建的程序把输入制作成发布产物。浏览器的请求读取已经做好的结果。编辑时间、构建时间、访问时间可能相差好几天。

## 做一张带制作时间的卡片

在配套的 `practice/01-next` 副本里，Node.js 24 下执行 `npm install`。新建 `app/shipping/page.jsx`。

```jsx
export default function Shipping() {
  const minimum = 2;
  const made = new Date().toISOString();
  return (
    <section>
      <h1>配送说明</h1>
      <p>满 {minimum} 本免运费</p>
      <time>{made}</time>
    </section>
  );
}
```

`export default` 提供这份页面文件的主要组件。minimum 是免运门槛。`new Date()` 在这段程序实际运行时取得一个时间对象，`.toISOString()` 把它写成像 `2025-01-01T08:00:00.000Z` 这样的统一时间文本。末尾 Z 表示 UTC。把这个值放在 time 标签里，可以追踪内容生成时间。

本章使用随项目固定的 Next.js 16 App Router 和默认配置。这个页面没有请求相关的输入，也没要求按次动态生成。运行生产构建，查看命令最后列出的路径分类。

```sh
npm run build
npm start
```

打开 `http://127.0.0.1:8371/shipping`。隔几秒刷新，再打开另一个窗口。在三个页面中记录 time。先将它与手表上的时间分开看，关注**多次访问是不是同一串字**。本例静态结果应保持不变。开发服务可能每次现场编译，不适合拿来验证此行为。

## 只改源文件，不重新制作

保持生产服务运行。把源文件 minimum 改为 3，保存，普通刷新。同一份生产产物仍然显示 2。按 Ctrl+C 停止服务，再执行 build 和 start。刷新后应显示 3，time 也变成新的值。

| 动作 | 文件里的 minimum | 访问时读者看到的门槛 |
| --- | ---: | ---: |
| 第一次 build 后 | 2 | 2 |
| 只改源文件 | 3 | 2 |
| 重新 build 并加载新产物 | 3 | 3 |

这个实验里的 time 是为理解生成时机人为放进去的标记。若需要向用户展示真正的「规则最后修改时间」，应当读取内容本身的修改记录。重新构建也能改变 time，哪怕文案没动过。

## 预生成的页面也可以有按钮

再打开配套的首页。首页的 time 保持不变，按钮点击次数却可以增加。预先准备的是第一次读取的内容，后续脚本仍然可以在浏览器里工作。也不要把「其中一个页面能预生成」等同于「整套工程能只复制 HTML 发布」。本仓库同时还有运行时接口和动态路由，需要相应的服务环境。

当内容来自外部接口时，多问一步「接口变化后谁触发新的构建」。如果价格更新频繁，长期使用旧版本的后果不可接受，就要考虑请求时计算或重新验证等方式。不同人看到不同资料的页面也要单独设计数据隔离。

<details>
<summary>推演　上午 9 点生成，10 点改规则，11 点有读者访问，12 点才重建。读者会看到哪一版？</summary>

前提是没有其他更新渠道，11 点得到 9 点的版本。12 点新产物还要真正替换旧部署，后续读者才有机会看到新内容。若前面还有其他缓存，还应检查它们的更新时间。

</details>

[App Router 的布局与页面](https://nextjs.org/docs/app/getting-started/layouts-and-pages)　·　[增量更新与生产验证](https://nextjs.org/docs/app/guides/incremental-static-regeneration)

## 换个情况，自己判断

运费说明页在上午构建成静态 HTML，下午只改了上游文档。项目没有重新构建或运行时取数。晚上新读者拿到哪一版？

- **A**　上午生成并留在网站目录里的静态版本
- **B**　总是拿到上游最近保存的值
- **C**　一定是空白页，静态页不能保存文字

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 上游内容的变化没有进入构建产物，下载同一个静态文件仍得到原值。

**如果你选了 B**　题目没有配置每次读取上游的逻辑，服务器仅提供已有文件。

**如果你选了 C**　静态生成本来就可以把当时的文字写入 HTML。

</details>

---

**继续动手**　[Next.js 用三只时钟分辨静态生成、请求渲染与增量再生成](../practice/01-next/README.md)　·　[独立完成一道变式](../practice/01-next/README.md#try-f0807)

**原始资料**　[nextjs.org](https://nextjs.org/docs/pages/building-your-application/rendering/static-site-generation)

[← Next.js](nextjs.md)　·　[专题目录](README.md)　·　[SSR →](ssr.md)
