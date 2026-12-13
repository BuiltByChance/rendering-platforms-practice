# 07　React Native 用同一组件实现带上限的移动书单

[← 上一章](../06-host/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-07)　·　[下一章 →](../08-flutter/README.md)

**验收目标**　写出不直接依赖 DOM 的界面，说明组件、事件与平台宿主的分工。

**部分实测**　React Native Web 0.21 与 React 19，Chrome 测试计数、上限及重置。真机步骤另列，未在设备安装

<details>
<summary>本章文件 · 5 份</summary>

- [App.jsx](App.jsx)
- [index.html](index.html)
- [main.jsx](main.jsx)
- [package.json](package.json)
- [vite.config.js](vite.config.js)

</details>

<a id="learn-f0909"></a><a id="learn-f0910"></a>

**先读懂这一步**　[前端跨平台](../../learn/cross-platform.md)　·　[React Native](../../learn/react-native.md)

<details>
<summary>先修回顾与原始资料 · 前端跨平台 / React Native</summary>

**前端跨平台（Cross-Platform Development）**　跨平台开发让多种终端共享部分代码和设计，同时在设备能力、输入方式、导航习惯与可访问性上保留必要差异。

[reactnative.dev](https://reactnative.dev/docs/platform-specific-code)　·　[独立练习](#try-f0909)

**React Native**　React Native 用 React 描述界面，通过平台原生组件展示视图、文字和交互。平台间可共享组件逻辑及部分界面代码。

[reactnative.dev](https://reactnative.dev/docs/intro-react-native-components)　·　[独立练习](#try-f0910)

</details>

在本章运行 `npm install` 和 `npm run dev`，手机尺寸查看 `http://127.0.0.1:8377/`。连续点「添加一本」三次，显示 3/3，按钮应禁用。重置回到 0/3。再用键盘走一次，检查焦点和禁用状态。

**[App.jsx](App.jsx)**

```jsx
import React,{useState} from 'react';
import {View,Text,Pressable,StyleSheet} from 'react-native';

export default function App(){
  const [n,set]=useState(0);
  return <View style={s.page}>
    <Text style={s.title}>书单 · {n}/3</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="添加一本"
      disabled={n===3} accessibilityState={{disabled:n===3}}
      onPress={()=>set(x=>Math.min(3,x+1))}
      style={({pressed})=>[s.btn,(pressed||n===3)&&s.dim]}>
      <Text style={s.label}>添加一本</Text>
    </Pressable>
    <Pressable accessibilityRole="button" onPress={()=>set(0)} style={s.btn}>
      <Text style={s.label}>重置</Text>
    </Pressable>
  </View>;
}
const s=StyleSheet.create({
  page:{paddingTop:70,paddingHorizontal:24,maxWidth:540},
  title:{fontSize:24,color:'#142f4b'},
  btn:{padding:14,borderRadius:10,backgroundColor:'#075e56',marginTop:12},
  label:{fontSize:18,color:'white',textAlign:'center'},
  dim:{opacity:0.6}
});
```

View 组织布局，Text 包裹文字，Pressable 使用 onPress 响应操作。StyleSheet 用对象描述样式，属性名用驼峰。样式数组中后面的同名属性可以覆盖前面定义。注意 React Native 的 flexDirection 默认按列。disabled 控制操作，accessibilityState 传递状态，更新函数再次限制数值范围。

**[vite.config.js](vite.config.js)**

```js
import {defineConfig} from 'vite';
export default defineConfig({
  resolve:{alias:[{find:/^react-native$/,replacement:'react-native-web'}]}
});
```
**[main.jsx](main.jsx)**

```jsx
import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
createRoot(document.querySelector('#app')).render(<App/>);
```

## 哪些可以复用

业务组件只从 react-native 获取基础组件。在这套 Web 入口中，Vite 别名让导入指向 react-native-web，由 React DOM 挂载。原生工程直接解析 react-native，由平台宿主提供视图。存储、分享、权限和安全区仍可能依赖平台。只把文本和数字传给共用逻辑，设备访问可拆成平台文件或函数参数。

## 到原生工程验证

在另一个空目录准备与设备兼容的 [Expo 开发环境](https://docs.expo.dev/get-started/create-a-project/)。使用空白 JS 模板，避免与文件路由模板混淆。

```sh
npx create-expo-app@latest reading-device --template blank
cd reading-device
npx expo start
```

在启动前将本章 App.jsx 的内容替换到模板 App.js。只复制组件，保留模板的依赖、入口与 Metro 配置。在配置好的 Android 模拟器中按终端提示打开，或用兼容的 Expo Go 在受信网络中加载测试项目。真机要补查系统字体放大、屏幕旋转、读屏提示、点击热区和应用退到后台后的状态。浏览器验证无法覆盖这些差异。

## 改写任务

加一个减号，要求零本时禁用，快速交替操作仍然满足 0 ≤ n ≤ 3。给两种平台复用相同规则。

<details>
<summary>实现要点</summary>

把 `(n,delta)=>Math.max(0,Math.min(3,n+delta))` 单独写成纯函数。onPress 用函数式 set 传 ±1。减法按钮 disabled 与 accessibilityState 都读取 n===0。先对输入 0、1、3 和越界更新做纯函数断言，再测页面文字、触控与键盘。重新加载页面会清空内存状态，若要记忆，另做持久化适配。

</details>

[React Native 组件](https://reactnative.dev/docs/components-and-apis) · [Pressable](https://reactnative.dev/docs/pressable) · [React Native Web](https://github.com/necolas/react-native-web)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0909"></a>

### 前端跨平台（Cross-Platform Development）

把数量约束抽到平台无关函数里，让网页和原生入口共同使用。

<details>
<summary>核对做法与结果</summary>

函数只接收当前值与增量，返回 0 至 3。用边界和连续点击序列验收。页面元素、触摸事件、存储和可访问性适配留在宿主层，分别检查不同设备。

[回看讲解](#learn-f0909)

</details>

<a id="try-f0910"></a>

### React Native

在 React Native 计数器中实现重置，并说清 Web 适配层能证明到哪一步。

<details>
<summary>核对做法与结果</summary>

用 View、Text 和 Pressable 等宿主抽象，绑定 onPress，记录当前值和禁用状态。在网页复核状态流后，还要在目标原生环境核对触摸、布局与无障碍语义。

[回看讲解](#learn-f0910)

</details>

---

[← 上一章](../06-host/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-07)　·　[下一章 →](../08-flutter/README.md)
