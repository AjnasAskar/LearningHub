# Flutter Lesson: State and Rebuilding

Welcome back, class. In Lesson 4, almost every frame started with one small event: something changed. Today we study that "something," which Flutter calls **state**, and how changing it makes the screen update.

---

## What is state?

**State** is any data that can change over time and affects what the user sees.

Examples:

- The number in a counter
- Whether a checkbox is ticked
- The text typed into a search box
- The list of messages in a chat
- Whether the user is logged in

Flutter's core idea can be written as a simple formula:

```
UI = f(state)
```

The screen is the result of your state. You never change the screen directly. You change the state, and Flutter rebuilds the screen from it.

> **Analogy:** Think of a scoreboard at a cricket match. The operator doesn't repaint the board by hand. They just update the score (the state), and the board displays the new number automatically.

---

## Two kinds of state

Flutter's documentation separates state into two kinds:

| Kind | Meaning | Examples |
|---|---|---|
| **Ephemeral (local) state** | Needed by only one widget | Current tab, animation progress, a checkbox's value |
| **App state** | Needed by many parts of the app | Logged-in user, shopping cart, settings, notifications |

For ephemeral state, a `StatefulWidget` with `setState` is perfect. For app state, we need better tools, which we'll see near the end of this lesson.

---

## The StatefulWidget: why two classes?

Here is the classic counter:

```dart
class Counter extends StatefulWidget {
  const Counter({super.key});

  @override
  State<Counter> createState() => _CounterState();
}

class _CounterState extends State<Counter> {
  int _count = 0;   // ← the state

  void _increment() {
    setState(() {
      _count++;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text('Count: $_count'),
        ElevatedButton(
          onPressed: _increment,
          child: const Text('+'),
        ),
      ],
    );
  }
}
```

Why split it into `Counter` and `_CounterState`? Remember Lesson 3:

- The **widget** (`Counter`) is immutable and short-lived. It is recreated on rebuilds, so it cannot hold changing data.
- The **State object** (`_CounterState`) is long-lived. It is created once and held by the Element, so `_count` survives every rebuild.

```
Counter (widget)  ──►  StatefulElement  ──holds──►  _CounterState
  thrown away            survives                    survives
  often                                              (_count lives here)
```

---

## How `setState` works

When you call `setState`, three things happen:

1. Flutter runs the function you passed (here, `_count++`).
2. It marks this widget's Element as dirty (`markNeedsBuild`, from Lesson 4).
3. It schedules a new frame.

On the next frame, Flutter calls `build` again. The new build reads the new `_count` and returns `Text('Count: 1')`. Then the three-tree comparison from Lesson 3 updates only what changed.

**Notice:** `setState` does not rebuild immediately and does not redraw the whole screen. It just says, "This part needs rebuilding on the next frame."

### Rules for `setState`

1. **Change the data inside (or just before) `setState`.** It only works because the next build reads the new value.

2. **Never call `setState` inside `build`.** That would request a rebuild during a rebuild, causing an endless loop or an error.

3. **Be careful after `await`.** If the user leaves the screen while data is loading, the State may already be removed. Calling `setState` then causes an error. Check `mounted` first:

```dart
Future<void> _loadData() async {
  final data = await api.fetchData();
  if (!mounted) return;       // widget is gone, stop here
  setState(() {
    _data = data;
  });
}
```

---

## The State lifecycle

A State object goes through a fixed series of steps during its life. Knowing them tells you where to put your code.

```
createState()
     │
     ▼
initState()  ─────────────── runs once, at the start
     │
     ▼
didChangeDependencies()  ─── when inherited data (e.g. Theme) changes
     │
     ▼
build()  ◄──────────────┐
     │                  │
     │   setState()  ───┤   rebuild loop
     │   didUpdateWidget() ─┘  (parent gave new widget)
     ▼
deactivate()  ────────────── removed from tree (maybe temporarily)
     │
     ▼
dispose()  ───────────────── runs once, at the end
```

| Method | When it runs | Use it for |
|---|---|---|
| `initState` | Once, when the State is created | Start controllers, subscriptions, first data load |
| `didChangeDependencies` | After `initState`, and when inherited data changes | Reading `Theme.of`, `MediaQuery.of` safely |
| `build` | Many times | Returning the UI only. Keep it fast, no heavy work |
| `didUpdateWidget` | When the parent rebuilds with new settings | Reacting to changed widget properties |
| `deactivate` | When removed from the tree | Rarely used directly |
| `dispose` | Once, when removed permanently | Cleaning up: controllers, timers, streams |

### Example with a controller

```dart
class _SearchBoxState extends State<SearchBox> {
  late final TextEditingController _controller;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController();   // create once
  }

  @override
  void dispose() {
    _controller.dispose();                   // clean up once
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return TextField(controller: _controller);
  }
}
```

If you forget `dispose`, the controller stays in memory after the screen closes. This is called a **memory leak**.

---

## Accessing the widget from State

Inside the State class, use `widget` to read the properties of its widget:

```dart
class Greeting extends StatefulWidget {
  final String name;
  const Greeting({super.key, required this.name});
  ...
}

// inside _GreetingState:
Text('Hello, ${widget.name}')
```

When the parent passes a new `name`, the State gets the new widget, `didUpdateWidget` runs, and `widget.name` now holds the new value.

---

## How much gets rebuilt?

When you call `setState`, only that widget and the widgets below it rebuild. Widgets above it and beside it are untouched.

```
App
 └── HomePage
      ├── Header           ← not rebuilt
      └── Counter          ← setState here
           ├── Text        ← rebuilt
           └── Button      ← rebuilt
```

This leads to three simple performance tips.

### Tip 1: Keep state low in the tree

If you put a counter's state at the top of `HomePage`, then the whole page rebuilds on every tap. If you move it into a small `Counter` widget, only that small part rebuilds.

### Tip 2: Use `const` widgets

```dart
const Text('Welcome')
```

A `const` widget is created once at compile time and reused. When Flutter sees the exact same object as before, it skips rebuilding that subtree entirely. This is a free speed-up, so use `const` wherever you can.

### Tip 3: Split large build methods into smaller widgets

Instead of one giant `build` method, create small widgets. Each one can rebuild on its own, and Flutter can skip the ones that didn't change. Helper methods that return widgets do not give this benefit, but separate widget classes do.

---

## Sharing state between widgets

So far, state lives in one widget. But what if two widgets need the same data?

### Option 1: Lifting state up

Move the state to their common parent, then pass data down and pass functions down for changes:

```dart
class _ParentState extends State<Parent> {
  int _count = 0;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        CountDisplay(count: _count),                                 // data down
        IncrementButton(onPressed: () => setState(() => _count++)),  // events up
      ],
    );
  }
}
```

The rule is: **data flows down, events flow up.**

This works well for small cases. But in big apps, you may have to pass data through many layers of widgets that don't need it, just to reach a deep child. This is called **prop drilling**, and it gets messy.

### Option 2: InheritedWidget

Flutter has a special widget for sending data down the tree to any descendant, without passing it through every layer. It's called `InheritedWidget`.

You already use it daily:

```dart
Theme.of(context)
MediaQuery.of(context)
Navigator.of(context)
```

Each `.of(context)` walks up the Element tree (remember, `context` is an Element) to find the nearest `InheritedWidget` of that type.

Its smart feature: a widget that reads it is registered as a **dependent**. When the InheritedWidget's data changes, Flutter rebuilds only those dependents, not the whole tree. This is when `didChangeDependencies` runs.

### Option 3: State management packages

Writing InheritedWidgets by hand is a bit wordy, so the community built packages on top of the same idea:

| Package | Simple description |
|---|---|
| **Provider** | A friendly wrapper around `InheritedWidget`. Officially recommended for beginners for a long time. |
| **Riverpod** | A newer, safer evolution of Provider, from the same author. Doesn't depend on context. |
| **Bloc / Cubit** | Separates business logic using events and streams. Popular in large teams. |
| **GetX, MobX, Redux** | Other approaches with different styles. |

All of them solve the same problem: keeping app state in one place and rebuilding only the widgets that depend on it. We will see how they fit into a full app structure in Lesson 8.

---

## Key points to remember

- **State** is data that changes over time. `UI = f(state)`.
- **Ephemeral state** belongs to one widget. **App state** is shared.
- A `StatefulWidget` splits into a short-lived **widget** and a long-lived **State**, which the Element holds.
- `setState` marks the widget dirty and schedules a rebuild on the next frame.
- Never call `setState` in `build`. Check `mounted` after `await`.
- Use `initState` to set things up and `dispose` to clean up.
- Only the widget that called `setState` and its children rebuild. Keep state low, use `const`, and split widgets.
- Share state by lifting it up, using `InheritedWidget`, or using packages like Provider, Riverpod, or Bloc.