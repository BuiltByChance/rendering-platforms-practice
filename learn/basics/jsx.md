# JSX 读法，为什么同一行里会出现三种花括号

[← 上一篇](network.md)　·　[基础目录](README.md)　·　[查术语与代码符号](symbols.md)　·　[下一篇 →](types.md)

[先猜结果，再一步步核对](../walk.md#walk-jsx)

在 React 的示例里，你可能还没看到界面就被一行代码拦住。先暂时不用装框架，读懂下面三行纯 JavaScript。可以在空白练习页的控制台逐段执行。

```js
const data = { price: 30, count: 2 };
function total({ price, count }) {
  return price * count;
}
console.log(total(data));
```

第一对花括号在等号右边，创建对象，放入两个叫 price 和 count 的属性。第二对在参数的位置，把传入对象里的两个属性取出来分别命名，这叫解构。第三对包着函数要执行的语句。结果是 60。

不熟悉解构时，可以把中间的函数换成下面的等价版本读。

```js
function total(props) {
  const price = props.price;
  const count = props.count;
  return price * count;
}
```

props 在这里就是一个普通的参数名。传进来的对象决定有哪些值可以取。

## 现在只改函数交回的东西

接下来是 JSX 片段，在有 JSX 转换工具的 React 文件里使用。普通浏览器控制台不能直接运行它。

```jsx
function Receipt({ price, count }) {
  return <p>合计 {price * count} 元</p>;
}
const view = <Receipt price={30} count={2} />;
```

JSX 是 JavaScript 的一种语法扩展，允许你在代码里写出类似 HTML 的界面描述。`<p>` 表示普通段落。中文写在标签里面会照原样显示。要把计算的结果放在中文中间，使用 `{price * count}`，这一次花括号表示切回 JavaScript 表达式。假如不用花括号，会直接出现 price * count 这些字符。

`<Receipt ... />` 里大写开头的 Receipt 是我们定义的组件。组件可以理解成自己给一块界面起的名字。`/>` 表示这里没有包在其中的内容。React 后续渲染这个描述时，会把传入的属性组成对象，类似 `{price: 30, count: 2}`。函数解构取到两个数，返回描述「合计 60 元」的段落。单独把描述存入 view 不会让浏览器自动显示，仍需把它交给 React 渲染到页面上。

## 看见两个花括号挨在一起怎么办

```jsx
<p style={{ color: 'green', fontSize: 24 }}>合计 {30 * 2} 元</p>
```

从外向内拆开。style 后面的第一层花括号表示「这里要用一个 JavaScript 值」。内层花括号创建一个有 color 和 fontSize 的对象。可以先写 `const look = { color: 'green', fontSize: 24 }`，再写 `<p style={look}>...`。这时能看出没有特殊的双括号运算。普通 CSS 里的 font-size 在这里使用 JavaScript 属性名 fontSize。

## 读懂按钮上最容易误会的一行

```jsx
<button disabled={count >= 2} onClick={() => onStep(1)}>加一张</button>
```

1. `count >= 2` 先算真假，真就让按钮禁用。`disabled={false}` 传入布尔值，别把 false 写成带引号的非空文字。
2. `onClick` 要接收一个函数。外层花括号说明这里开始写 JavaScript。
3. `() => onStep(1)` 创建函数。空括号说明我们没给点击事件传进来的参数取名。箭头右边是以后点击时才做的动作。
4. `onStep(1)` 调用外面交来的函数，并把数字 1 作为参数。若直接写 `onClick={onStep(1)}`，这次调用在准备画面时就发生了。

## 把一行状态声明先当成普通数组读

```js
const pair = [1, n => console.log('将要设置', n)];
const [count, setCount] = pair;
console.log(count);
setCount(count + 1);
```

数组第一项是数字 1，第二项是函数。方括号出现在等号左边时按位置拆开。count 取到 1，setCount 取到函数。最后在控制台显示「将要设置 2」。这个普通函数只会打印，不保留新值。换成 React 提供的 `useState(1)`，返回的第二项才会把更新交给 React，在下一次调用组件时提供更新后的状态。数组解构是语言语法，保存状态是 React 的功能。

<details>
<summary>不运行先试　price="30" 和 price={30} 做乘法看起来都能用，怎样证明确有区别？</summary>

在组件内输出 `typeof price`。前者是 string，后者是 number。再试 `price + 5`，文字得到 305，数字得到 35。乘法可能先转换类型，刚好掩盖了数据类型的差别。用加法或显式检查能及时看出来。

</details>

[React 中如何写 JSX](https://react.dev/learn/writing-markup-with-jsx)　·　[JSX 花括号](https://react.dev/learn/javascript-in-jsx-with-curly-braces)　·　[传递属性](https://react.dev/learn/passing-props-to-a-component)　·　[事件响应](https://react.dev/learn/responding-to-events)

---

[先猜结果，再一步步核对](../walk.md#walk-jsx)　·　[← 上一篇](network.md)　·　[基础目录](README.md)　·　[查术语与代码符号](symbols.md)　·　[下一篇 →](types.md)
