# 08　Flutter Web 创建书单、测试交互并交付浏览器产物

[← 上一章](../07-native/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-08)

**验收目标**　用 Dart 状态管理复现 0 至 3 本的计数器，独立完成脚手架、测试、构建与本地预览。

**实测**　Flutter 3.50.3，组件测试、Web 生产构建、Chrome 点击及静态入口检查。浏览器测试用本地构建中的 CanvasKit 和可联网的默认字体。未发布到托管平台

<details>
<summary>本章文件 · 2 份</summary>

- [lib/main.dart](lib/main.dart)
- [test/widget_test.dart](test/widget_test.dart)

</details>

<a id="learn-f0911"></a>

**先读懂这一步**　[Flutter Web](../../learn/flutter-web.md)

<details>
<summary>先修回顾与原始资料 · Flutter Web</summary>

**Flutter Web**　Flutter Web 把使用 Dart 与 Flutter 编写的界面部署到浏览器，适合重用已有应用的组件和交互逻辑。

[docs.flutter.dev](https://docs.flutter.dev/platform-integration/web/faq)　·　[独立练习](#try-f0911)

</details>

按 [Flutter 安装文档](https://docs.flutter.dev/install) 配置 Flutter SDK 和 Chrome。先用 `flutter doctor -v` 和 `flutter devices` 确认 Web 工具链与浏览器可用。该练习不依赖 Android 模拟器。进入本章执行以下命令。

```sh
flutter create --platforms=web --empty --project-name=reading_counter demo
```

把本章的 lib/main.dart 复制到 demo/lib/main.dart，test/widget_test.dart 复制到 demo/test/widget_test.dart，必要时新建 test 目录。在 demo 内继续运行。项目名影响测试里的 package 导入。

**[lib/main.dart](lib/main.dart)**

```dart
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: ReadingPage()));

class ReadingPage extends StatefulWidget {
  const ReadingPage({super.key});

  @override
  State<ReadingPage> createState() => _ReadingState();
}

class _ReadingState extends State<ReadingPage> {
  int count = 0;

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
}
```

## 读懂界面更新

MaterialApp 提供主题和基础导航环境。Scaffold 组织顶栏与正文。StatefulWidget 描述配置，关联的 State 保存 count。按下 Add 时 setState 同步修改字段并安排重建。达到 3 时 onPressed 变成 null，按钮呈现禁用状态。单独改字段不保证屏幕会立刻变化。build 应根据当前状态返回组件树，避免每次重新构建都写数据或发请求。

```sh
cd demo
flutter pub get
flutter test
flutter run -d chrome
```

预期从 Books 0/3 增到 Books 3/3，Add 禁用，Reset 归零。按终端提示退出开发服务。验证响应式宽度、键盘与可读文字，不要假定浏览器里每个组件都对应一个普通 HTML 元素。

**[test/widget_test.dart](test/widget_test.dart)**

```dart
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:reading_counter/main.dart';

void main() {
  testWidgets('add at most three and reset', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: ReadingPage()));
    expect(find.text('Books 0/3'), findsOneWidget);
    for (var i = 1; i <= 3; i++) {
      await tester.tap(find.text('Add'));
      await tester.pump();
      expect(find.text('Books $i/3'), findsOneWidget);
    }
    final add = tester.widget<FilledButton>(find.byType(FilledButton));
    expect(add.onPressed, isNull);
    await tester.tap(find.text('Reset'));
    await tester.pump();
    expect(find.text('Books 0/3'), findsOneWidget);
  });
}
```

pumpWidget 挂载整棵测试树，tap 发送事件，pump 推进一帧，检查文字和按钮属性。若写了状态更新却在断言前没有 pump，测试可能仍在读上一帧。

## 发布前核对

```sh
flutter build web
python -m http.server 8378 --bind 127.0.0.1 --directory build/web
```

访问 `http://127.0.0.1:8378/`。交付整个 build/web，包含脚本、资源和引导文件。若改在 `/manual/` 子路径提供，按对应版本命令用 `flutter build web --base-href /manual/` 重新构建并在同一路径提供文件。只打开本机 index.html 容易遇到浏览器资源加载限制。若白屏，先看控制台首个错误，再核对脚本、字体、渲染器和部署前缀。

### 如果按钮有底色却没有文字

本例在一次阻断外部字体的浏览器试验中仍出现按钮轮廓，文字却缺失。重新允许默认字体请求后显示 Books 0/3，点击 Add 变为 Books 1/3。遇到类似现象先检查 Network 中字体、Wasm 与脚本的请求和控制台。如果交付目标限制联网，选择有合法使用权且覆盖所需字符的字体放在 demo/assets/Reading.ttf，在 pubspec.yaml 已有的 flutter 下面添加 fonts，注意缩进和层级。

```yaml
flutter:
  uses-material-design: true
  fonts:
    - family: Reading
      fonts:
        - asset: assets/Reading.ttf
```

将入口改为 `runApp(MaterialApp(theme: ThemeData(fontFamily:'Reading'), home: const ReadingPage()))`。再次 pub get 并重新构建。根据 SDK 的 Web 初始化选项核对渲染器资源的地址，阻断外部访问后用全新浏览器配置验证，不依赖旧缓存。

[打包字体](https://docs.flutter.dev/cookbook/design/fonts) · [Web 初始化与渲染资源](https://docs.flutter.dev/platform-integration/web/initialization)

## 自己完成

让父组件传入 limit，分别测试 1 和 5。怎样避免测试文案与计数上限分离？

<details>
<summary>验收</summary>

在 ReadingPage 添加带正数约束的 final int limit 与构造参数。状态中用 widget.limit 计算按钮是否可用，文字也从同一值插值。把组件测试封装成随 limit 变化的用例，每一组点击到上限再检查禁用和重置。如果父组件能在运行中把上限调小，还应明确截断或保留已有数量的业务规则，并加一条更新组件配置的测试。

</details>

[交互与状态](https://docs.flutter.dev/ui/interactivity) · [组件测试](https://docs.flutter.dev/cookbook/testing/widget/introduction) · [Web 构建](https://docs.flutter.dev/platform-integration/web/building)

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0911"></a>

### Flutter Web

给 Flutter Web 计数器增加清零按键，并补一个点击后立刻检查文字的 widget 测试。

<details>
<summary>核对做法与结果</summary>

事件回调通过 setState 改数量。测试中 tap 后 pump 再查找零值和禁用状态。运行 flutter test 与 flutter build web，在目标 base-href 下核对资源和字体。

[回看讲解](#learn-f0911)

</details>

---

[← 上一章](../07-native/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-08)
