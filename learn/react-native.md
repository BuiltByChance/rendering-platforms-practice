# React Native 的 View、Text、Pressable 如何组成一张能增减的书单

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/07-native/README.md)　·　[独立练习](../practice/07-native/README.md#try-f0910)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[JSX 花括号、组件属性和点击函数](basics/jsx.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[前端跨平台](cross-platform.md)　·　[React](https://github.com/BuiltByChance/ui-frameworks-practice/blob/main/learn/react.md)

React 网页里熟悉的 div 和 button 都是浏览器提供的。现在希望用 React 描述一块也能在手机宿主中显示的界面。React Native 提供对应的基础组件。用 View 组织区域，用 Text 放文字，用 Pressable 接收按压。与点击后能否继续增加有关的规则，仍由书单组件负责。

我们先在浏览器使用 React Native Web 练习同一套组件写法，最后标出迁到原生环境要改哪一层。浏览器中的通过结果不替代 Android 或 iOS 的真机检查。

## 从一个文件跑起来

在 `practice/07-native` 的副本用 Node.js 24 运行 `npm install`，保留 main.jsx 和 vite.config.js，只将 App.jsx 的内容换成以下代码。执行 `npm run dev`，访问 `http://127.0.0.1:8377/`。可用开发者工具将视口设为约 375px 宽。

```jsx
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function App() {
  const [n, setN] = useState(0);
  const limit = 3;
  const full = n >= limit;
  const empty = n === 0;

  function change(step) {
    setN(old => Math.max(0, Math.min(limit, old + step)));
  }

  return (
    <View style={styles.page}>
      <Text style={styles.title}>书单 {n}/{limit}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="添加一本"
        accessibilityState={{ disabled: full }}
        disabled={full}
        onPress={() => change(1)}
        style={({ pressed }) => [
          styles.button, (pressed || full) && styles.dim
        ]}>
        <Text style={styles.label}>添加一本</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="减少一本"
        accessibilityState={{ disabled: empty }}
        disabled={empty}
        onPress={() => change(-1)}
        style={[styles.button, empty && styles.dim]}>
        <Text style={styles.label}>减少一本</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 24 },
  title: { fontSize: 24 },
  button: { padding: 14, marginTop: 12, backgroundColor: '#075e56' },
  label: { color: 'white', textAlign: 'center' },
  dim: { opacity: 0.55 }
});
```

## 先看行为，再看样式

App 的第一行状态从 0 起步。`full` 与 `empty` 是每次按现有数量重新算出的真假值。它们不需要额外保存。change 只收一个参数 step。正一表示增加，负一表示减少。把更新函数交给 setN，让 React 提供最新的旧数量 old。即使由别处误触发一次加一，外面的 min 和 max 仍将结果限制在 0 到 3。

`<View>` 包住整块，内部有标题和两项操作。标题内两个表达式分别显示数量与上限，中间的斜线是显示给人的字符。普通文字放在 Text 里。Pressable 通过 `onPress` 接收动作。`() => change(1)` 先把做法交出去，用户操作时再调用。若直接写 `change(1)`，生成页面就会请求改数量。

disabled 控制能否按。accessibilityRole 描述这是一项按钮操作，accessibilityLabel 给它可读名字，accessibilityState 给使用辅助技术的人传递禁用情况。双花括号里外层用于 JSX 传值，内层是对象。样式变淡只是一种视觉提示，不会单独阻止操作。

## 把样式数组拆开读

`StyleSheet.create` 接收一个有名字的样式对象。`styles.button` 取其中的一份。写 `backgroundColor`、`marginTop`，即把 CSS 中用短横线连接的词改成后一个词首字母大写的属性名。这里的数值是布局使用的逻辑单位。React Native 布局中常见的 Flex 排列默认方向为列，和许多网页例子里 Flex 的行方向不同。

第二个按钮的样式数组先放基本样式，再看 empty。`empty && styles.dim` 在 empty 成立时加入变淡的样式。第一项按钮多一层函数。组件会把正在按下等信息交给这个函数，`({ pressed })` 从对象取出 pressed。按住或者已满，最后一项样式就会生效。后面的有效样式可覆盖前面同名的设置。

## 为什么包装成 Web 也能跑

看原工程 vite.config.js，里面的 alias 规则将恰好叫 react-native 的导入解析到 react-native-web。`/^react-native$/` 是匹配模式，开头的 ^ 和结尾的 $ 在这里要求完整名称匹配。在 main.jsx 中能看到 React DOM 挂到网页 #app 的那一步。App.jsx 内却无需自己找 DOM 元素。

原生工程使用自己的运行入口和打包工具。按配套实作用兼容的 Expo 空白 JavaScript 工程时，把 App.jsx 的组件内容移到它的 App.js，保留新工程入口和依赖。测试设备上的按压、读屏、字体缩放和旋转。不要把浏览器专用的 Vite 别名一起搬过去。

<details>
<summary>自己完成　加一个重置按钮，用 0、1、3 三个起点分别验收。</summary>

在最外层 View 结束之前追加下面的组件。

```jsx
<Pressable accessibilityRole="button" onPress={() => setN(0)}
           style={styles.button}>
  <Text style={styles.label}>重置</Text>
</Pressable>
```

从任何起点重置都应该回到 0/3，减少一本禁用，添加一本可用。再按两次添加、一次减少，检查得到 1/3。最后只用键盘激活添加按钮，确认 Web 入口也能操作。

</details>

[Pressable 的事件和回调](https://reactnative.dev/docs/pressable)　·　[样式组织](https://reactnative.dev/docs/style)　·　[Flex 布局](https://reactnative.dev/docs/flexbox)　·　[Expo 项目](https://docs.expo.dev/get-started/create-a-project/)

## 换个情况，自己判断

React Native 的 Pressable 写 onPress={add()}。刚显示画面就发生数量变化。要把加一留到用户按下时，应怎么写？

- **A**　onPress={add() + 1}
- **B**　onPress={add}
- **C**　把容器 View 的名字改成 add

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 把函数本身交给控件，按下时再调用。若需固定传入数字，也可传一个在执行时调用 add(1) 的函数。

**如果你选了 A**　外层加法依然要先调用 add，所以准备界面时就产生了动作。

**如果你选了 C**　事件的执行时机由属性接到的值决定，给容器改名无法改变求值顺序。

</details>

---

**继续动手**　[React Native 用同一组件实现带上限的移动书单](../practice/07-native/README.md)　·　[独立完成一道变式](../practice/07-native/README.md#try-f0910)

**原始资料**　[reactnative.dev](https://reactnative.dev/docs/intro-react-native-components)

[← 前端跨平台](cross-platform.md)　·　[专题目录](README.md)　·　[Flutter Web →](flutter-web.md)
