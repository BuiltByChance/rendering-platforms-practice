# Flutter Web 从 Dart 的第一个括号读到按钮为什么会变灰

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/08-flutter/README.md)　·　[独立练习](../practice/08-flutter/README.md#try-f0911)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[赋值、字符串、真假、条件与逐行跟踪](basics/thinking.md)

**需要时回看**　[前端跨平台](cross-platform.md)

做一个只有三个动作的应用。显示书单数量，点 Add 加一本，点 Reset 清零。上限是三本。我们借这个界面学习 Dart 和 Flutter，最后把程序构建成可以在浏览器中打开的文件。刚接触这门语言，先看变量和函数，再看组件之间的层级。

Dart 是源代码所用的编程语言。Flutter 提供用来描述界面的组件、管理更新的机制以及构建工具。组件在这里叫 Widget。Flutter Web 是把这份 Flutter 应用运行在浏览器里的方式。写 Dart 组件树时无需手工逐个写 HTML 元素。

## 准备好要运行的工程

按 [官方安装步骤](https://docs.flutter.dev/install) 准备 Flutter SDK 和 Chrome。SDK 是一套包含开发、检查和构建命令的工具。先在终端运行 `flutter doctor -v` 和 `flutter devices`，确认 Web 环境和浏览器可用。此处练习浏览器版本，不要求先跑手机模拟器。

将 `practice/08-flutter` 复制一份，在副本目录运行下面这条命令。不要在已经存在的同名项目上反复创建。

```sh
flutter create --platforms=web --empty --project-name=reading_counter demo
```

create 创建项目。platforms 选择要生成的目标平台。empty 要求最小起点。project-name 是程序包名，测试文件中也会用它。最后的 demo 是实际新建的目录名。项目包名与磁盘上的目录可以不同。

副本里原先就有一份 `lib/main.dart` 和一份 `test/widget_test.dart`。将它们依次复制到新项目的 `demo/lib/main.dart` 和 `demo/test/widget_test.dart`。新项目没有 test 目录时先创建。进入 demo 目录运行以下命令。

```sh
flutter pub get
flutter test
flutter run -d chrome
```

第一条按工程配置获取依赖。第二条运行配套组件测试。第三条启动 Chrome 开发预览。先亲自点击 Add 三次，文字从 Books 0/3 变成 Books 3/3，按钮禁用。Reset 又回到 0。现在回头读刚才复制的代码。

## 第一层，程序从 main 开始

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: ReadingPage()));
```

import 引入包含常用界面组件的库。行尾的分号表示这条语句结束。`main` 是入口函数名。左边 void 表示调用者不需要从这里拿回一个有用的值。`()` 表示这个函数没有参数。`=>` 是只写一个表达式时的函数体简写。也可以把这一行展开成下面的写法，两种选一种，不能同时定义两个 main。

```dart
void main() {
  runApp(const MaterialApp(home: ReadingPage()));
}
```

从内向外读。`ReadingPage()` 创建我们自己写的书单页面。`home:` 表示按参数名称把页面交给 MaterialApp，作为第一张主页面。MaterialApp 提供这类界面需要的主题等环境。const 在这里说明这份配置可以是编译期常量。runApp 把最外层组件交给 Flutter 显示。

## 第二层，外面的页面定义和里面的可变状态

```dart
class ReadingPage extends StatefulWidget {
  const ReadingPage({super.key});

  @override
  State<ReadingPage> createState() => _ReadingState();
}

class _ReadingState extends State<ReadingPage> {
  int count = 0;

  // 后面接 build 方法
}
```

先认识这些写法，暂时不把这个省略了 build 的片段单独拿去运行。

- `class` 定义一类对象。extends 表示在已有类别的基础上扩展。StatefulWidget 表示这块界面会与一份可变化的状态关联。
- `const ReadingPage({super.key});` 是构造方法，调用 ReadingPage 时可以传入名为 key 的参数并交给父类。花括号出现在参数列表里，表示这里用命名参数。
- `@override` 标明下面是在实现或替换父类规定的方法。`State<ReadingPage>` 的尖括号是类型参数，说明这份状态属于哪一类页面。
- `createState()` 被框架调用时，返回一份 _ReadingState。名字开头的下划线表示在当前 Dart 库内部使用。
- `int count = 0;` 给每个状态对象准备一项整数，初始为 0。外层组件的配置可以是 const，实际可以变化的是这份 State 里的字段。

## 第三层，build 用当前的 count 描述一张画面

下面是配套文件中放在 _ReadingState 里的方法。注意把前一段的省略行和这里连起来读。

```dart
@override
Widget build(BuildContext context) {
  return Scaffold(
    appBar: AppBar(title: const Text('Reading list')),
    body: Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text('Books $count/3'),
          FilledButton(
            onPressed: count >= 3 ? null : () => setState(() => count++),
            child: const Text('Add'),
          ),
          TextButton(
            onPressed: () => setState(() => count = 0),
            child: const Text('Reset'),
          ),
        ],
      ),
    ),
  );
}
```

Widget 写在方法名前，表明 build 交回一个组件。context 由框架提供，代表组件所处的位置和相关环境。return 后的 Scaffold 组织上方标题栏和正文。Center 将自己的子项放在中间。child 接一个组件，children 接方括号围住的列表。Column 让列表里的文字、按钮和重置按钮纵向排列。mainAxisSize 设为 min，让这列在主轴方向尽量只占内容需要的空间。

`'Books $count/3'` 是字符串插值。$count 会被替换为当前整数的文字形式，斜线和 3 保留。count 为 2 时就是 Books 2/3。若要插入复杂表达式，可以写 `'还可加 ${3 - count} 本'`。

## 把最密的一行拆开

`count >= 3 ? null : () => setState(() => count++)` 做了两次选择。先判断数量是否达到 3。达到时交给 onPressed 的是 null，表示没有可调用的操作，FilledButton 因而显示禁用。没达到时，把一个没有参数的函数交给按钮。

这个函数被按下时才执行。`setState(…)` 里面又有一个函数，负责同步修改状态。count++ 在这里让 count 增加一。修改之后 Flutter 会安排这份状态关联的界面重新构建。把这段操作单独展开，可以这样读。

```dart
void addOne() {
  setState(() {
    count = count + 1;
  });
}
```

若把 addOne 作为 _ReadingState 中的另一个方法，按钮就能写成 `onPressed: count >= 3 ? null : addOne,`。最后是函数名，不加调用括号。状态为 2 时点击，count 变 3，下一次 build 传 null，这正是第三次点击后变灰的原因。

## 让测试替你复查，再构建成网站

打开同工程的 test/widget_test.dart。`pumpWidget` 先把整棵组件树放进测试环境。`find.text('Add')` 按文字找到控件。`tester.tap` 模拟按下，`tester.pump()` 让下一帧有机会绘制。`expect` 把实际观察和预期比较。循环后还会取得 FilledButton，检查 onPressed 确实为 null。只检查数字到了 3，无法判断还能否接着点。

退出开发预览，在 demo 里运行以下两行。

```sh
flutter build web
python -m http.server 8378 --bind 127.0.0.1 --directory build/web
```

访问 `http://127.0.0.1:8378/`，重新验收三次 Add 和一次 Reset。交付的是整个 build/web，里面还有脚本、资源和引导文件。不同组件未必对应一枚能在 Elements 里找到的普通 HTML 标签。若有背景却没有文字，检查字体、渲染器资源和网页脚本的请求。配套实作记录了浏览器中实际遇到的一次字体问题。

<details>
<summary>改写　把上限改为 5 后，文字正确但按了三次仍然不能加，应该查哪些位置？</summary>

除了字符串里显示的 3，还有 onPressed 前的 `count >= 3`。先同步修改两处，再把组件测试里循环结束条件和文字预期也改为 5，验证第 5 次后禁用以及重置。下一步可把上限集中成一个字段，让文字和比较都从它取值，避免再次漏改。

</details>

[Dart 类与构造方法](https://dart.dev/language/classes)　·　[Dart 函数](https://dart.dev/language/functions)　·　[状态更新](https://api.flutter.dev/flutter/widgets/State/setState.html)　·　[组件测试](https://docs.flutter.dev/cookbook/testing/widget/introduction)　·　[Web 构建](https://docs.flutter.dev/platform-integration/web/building)

## 换个情况，自己判断

Flutter 数量上限为 3。把按钮写成 onPressed: count &lt; 3 ? add : null。现在 count 等于 3，界面重建后会怎样？

- **A**　仍能点击，因为 null 是一个返回零的函数
- **B**　界面一重建就自动把 count 减回 2
- **C**　按钮禁用，无法通过这次按动调用 add

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 条件为假，三元表达式取最后一项 null。这里没有另设长按动作，按钮没有可执行的回调。

**如果你选了 A**　null 表示没有提供这个回调，不是一个等待执行的函数。

**如果你选了 B**　该表达式只决定回调是否存在，没有给数量赋新值。

</details>

---

**继续动手**　[Flutter Web 创建书单、测试交互并交付浏览器产物](../practice/08-flutter/README.md)　·　[独立完成一道变式](../practice/08-flutter/README.md#try-f0911)

**原始资料**　[docs.flutter.dev](https://docs.flutter.dev/platform-integration/web/faq)

[← React Native](react-native.md)　·　[专题目录](README.md)
