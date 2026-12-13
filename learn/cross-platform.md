# 前端跨平台开发先决定哪些代码可以共用

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/07-native/README.md)　·　[独立练习](../practice/07-native/README.md#try-f0909)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[前端框架与库](https://github.com/BuiltByChance/ui-frameworks-practice/blob/main/learn/ui-frameworks.md)　·　[状态管理](https://github.com/BuiltByChance/ui-frameworks-practice/blob/main/learn/state-management.md)

网页版和手机应用都可以添加图书，书单最多三本。在网页里用鼠标、键盘操作，在手机里常用手指触摸。即使两台设备上的按钮长得不同，规则仍然是从 0 开始，每次加 1，到了 3 就不能继续增加。先把这条规则与设备分开，跨平台就有了一个可以验证的起点。

这里的**平台**包括程序的运行环境、用户输入、系统提供的能力和最终画界面的方式。所谓跨平台开发，是让同一项目中的一部分代码可以服务多个目标，另外一部分根据需要适配不同环境。

## 先写一段既没有页面也没有手机的程序

在新练习目录新建 `count.mjs`，用 Node.js 24 执行 `node count.mjs`。

```js
function change(count, step, limit) {
  const wanted = count + step;
  return Math.max(0, Math.min(limit, wanted));
}

let n = 0;
for (const step of [1, 1, 1, 1, -1, -1, -1, -1]) {
  n = change(n, step, 3);
  console.log(n);
}
```

函数的三个输入依次是现有数量、本次变化量和允许上限。先算出这次想变成几本。`Math.min(limit, wanted)` 把过高的值压到上限，`Math.max(0, …)` 把负数抬回 0。return 将结果交给调用者。循环中的正数模拟加，负数模拟减。程序应该打印 `1、2、3、3、2、1、0、0`。

这段逻辑不需要 document，也不关心按钮叫 onClick 还是 onPress。可以在不同 JavaScript 运行环境里使用。若换成 Dart 写 Flutter，语言不同，不能直接把这段 JavaScript 粘进 Dart 文件，但这组输入和期望输出可以继续用来验收。

## 再确定谁负责收集操作、谁负责画结果

| 需求 | React 网页 | React Native | Flutter |
| --- | --- | --- | --- |
| 组织一块区域 | div 或 section | View | 例如 Column |
| 显示数量 | p 里的文字 | Text | Text |
| 接受用户操作 | button 的 onClick | Pressable 的 onPress | FilledButton 的 onPressed |
| 状态变化后 | 用新状态再次描述界面 | 用新状态再次描述界面 | 请求状态更新并重建相关部分 |

在不同框架的界面层里，也要回答相同的三个问题。数量的值在哪里。哪一步计算下一次数量。谁根据新值把按钮变成禁用。把这三个位置标在代码旁边再对照，组件名字就不会只是需要背的词。

## 一个只在浏览器里能工作的写法

`document.querySelector('#count')` 明确依赖浏览器的页面对象模型。原生应用中的文字可能由平台视图负责，没有同样的 document。若想复用计数逻辑，就让共用函数只接收数字并交回数字，显示和保存交给外层。还需要访问相机或系统分享时，可以为不同平台分别提供实现，把结果交回共同业务逻辑。

配套示例把同一份 React Native 风格的组件通过 react-native-web 显示在浏览器里。它能验证计数、上限、重置和部分键盘行为。真机的系统字体放大、返回操作、触控区域、退到后台后的恢复和权限提示，仍需在相应设备检查。把桌面浏览器拉窄只能检查其中一部分。

<details>
<summary>改写　移动端上限变为 5，网页仍为 3，需要复制 change 函数吗？</summary>

传入不同的 limit 即可。让两端共用输入序列 `[1,1,1,1]`。上限 3 时结果是 1、2、3、3，上限 5 时是 1、2、3、4。按钮禁用和页面文字也要读取各自使用的同一份 limit。若上限代表真实权益，最终仍由业务服务判断。

</details>

[平台基础组件](https://reactnative.dev/docs/intro-react-native-components)　·　[Flutter 的界面组成](https://docs.flutter.dev/ui)

## 换个情况，自己判断

浏览器和手机应用都要实现三本上限，但一个使用 HTML 按钮，另一个使用原生控件。首先值得尝试共享什么？

- **A**　把浏览器里的 document.querySelector 直接放到所有手机组件
- **B**　强制两个平台有完全一样的物理像素和字体文件
- **C**　输入旧数量和变更量、返回合法新数量的纯计算

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 上下限规则不依赖具体界面。对两端用同一组样例验证，再给各自控件连接动作。

**如果你选了 A**　原生环境不一定提供浏览器的文档对象，访问控件的方式属于平台相关部分。

**如果你选了 B**　尺寸与可访问性还要适应平台。复用业务计算不要求每一处显示完全相同。

</details>

---

**继续动手**　[React Native 用同一组件实现带上限的移动书单](../practice/07-native/README.md)　·　[独立完成一道变式](../practice/07-native/README.md#try-f0909)

**原始资料**　[reactnative.dev](https://reactnative.dev/docs/platform-specific-code)

[← GitHub Pages](github-pages.md)　·　[专题目录](README.md)　·　[React Native →](react-native.md)
