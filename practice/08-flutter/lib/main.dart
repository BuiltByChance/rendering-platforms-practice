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
