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
