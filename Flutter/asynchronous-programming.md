# Asynchronous Programming in Dart & Flutter

---

## 1. Synchronous vs Asynchronous Programming

### Synchronous Execution
- Executes sequentially line by line.
- Each operation must complete before the next instruction begins.
- Blocking: If an operation takes time (e.g., waiting for I/O), the entire thread stalls.

### Asynchronous Execution
- Allows an operation to initiate and complete later without requiring the caller to wait synchronously.
- **Key Concept**: Asynchronous does **not** automatically mean parallel execution. It coordinates operations that finish at a later time on the same thread/isolate.

---

## 2. Understanding the Dart Event Loop

Dart programs execute within an **isolate** driven by a single-threaded **event loop**. The loop coordinates three phases of work in order:

```text
[ Synchronous Code ]  ──▶  [ Microtask Queue ]  ──▶  [ Event Queue ]
(Executes immediately)      (High-priority tasks)     (I/O, timers, clicks)
```

### Execution Priority Order
1. **Synchronous Code**: Executes immediately to completion.
2. **Microtask Queue (`scheduleMicrotask`, `Future.microtask`)**:
   - Processed before returning to the event queue.
   - Used for internal, high-priority actions that must complete before other events.
3. **Event Queue (`Future()`, I/O, user input, timers, UI draw calls)**:
   - Handles standard asynchronous events.

> **Caution**: Microtasks execute before the next event-queue event. Excessive scheduling in the microtask queue will **starve** the event queue, freezing UI events and I/O.

### Code Comparison

```dart
import 'dart:async';

void main() {
  print('1: Synchronous start');

  Future(() {
    print('4: Event queue task');
  });

  Future.microtask(() {
    print('3: Microtask queue task');
  });

  print('2: Synchronous end');
}

// Output Order:
// 1: Synchronous start
// 2: Synchronous end
// 3: Microtask queue task
// 4: Event queue task
```

---

## 3. Future

A `Future<T>` represents a value (or error) that will become available at a later time.

- A `Future` has two states: **Uncompleted** and **Completed**.
- Completes **only once**, either with:
  - A value of type `T` (`Future<T>`)
  - An error (`error`)

```dart
Future<String> fetchUserGreeting() {
  return Future.delayed(
    const Duration(seconds: 2),
    () => 'Hello, Flutter Developer!',
  );
}
```

---

## 4. Async and Await

The `async` and `await` keywords provide declarative, synchronous-looking syntax for asynchronous operations.

### What Does `await` Actually Do?
- **Suspends execution** of the current async function until the awaited `Future` completes.
- **Non-blocking**: It does **not** block the Dart isolate or UI thread.
- Other events on the event loop continue to execute while the function is suspended.

```dart
Future<void> displayGreeting() async {
  print('Loading...');
  // Suspends here, but the UI thread remains responsive:
  final greeting = await fetchUserGreeting();
  print(greeting);
}
```

---

## 5. Sequential vs Concurrent Futures

### Sequential Execution
Each operation begins only after the preceding one completes.
- **Use Case**: Dependent operations (e.g., fetch auth token $\to$ fetch user profile $\to$ fetch account details).

```dart
Future<void> loadProfileSequentially() async {
  // If each takes ~2s, total execution time is ~6s
  final token = await fetchAuthToken();
  final profile = await fetchProfile(token);
  final orders = await fetchOrders(profile.id);
}
```

### Concurrent Execution
Multiple independent operations start at the same time before awaiting their results.
- **Use Case**: Independent network or I/O calls where order does not matter.

```dart
Future<void> loadDashboardConcurrently() async {
  // All three start immediately:
  final userFuture = fetchUser();
  final postsFuture = fetchPosts();
  final settingsFuture = fetchSettings();

  // Await results concurrently:
  final user = await userFuture;
  final posts = await postsFuture;
  final settings = await settingsFuture;
}
```

### `Future.wait`
A cleaner approach to wait for multiple futures together:

```dart
Future<void> loadDashboardWithWait() async {
  final results = await Future.wait([
    fetchUser(),
    fetchPosts(),
    fetchSettings(),
  ]);

  final user = results[0];
  final posts = results[1];
  final settings = results[2];
}
```

> **Important**: Concurrency is not the same as parallelism. Initiating concurrent asynchronous I/O operations improves latency by overlapping wait times, but Dart code itself continues running on a single isolate unless offloaded.

---

## 6. Error Handling in Async Code

Asynchronous operations can fail due to network dropped connections, timeouts, parsing errors, or authentication failures.

### Using `try-catch-finally`

```dart
Future<void> fetchUserData() async {
  try {
    final response = await apiClient.getUser();
    processUser(response);
  } on SocketException catch (e) {
    print('Network failure: $e');
  } on TimeoutException catch (e) {
    print('Request timed out: $e');
  } catch (e, stackTrace) {
    print('Unexpected error: $e\n$stackTrace');
  } finally {
    hideLoadingIndicator();
  }
}
```

### Unhandled Exceptions
If an exception is thrown inside an `async` function and not caught, the returned `Future` completes with that error. The caller must handle it:
- Using `try/catch` around `await`
- Or using `.catchError()` on the `Future` chain

---

## 7. Streams

While a `Future` delivers a single value once, a `Stream` delivers an asynchronous sequence of events over time.

### Asynchronous Generators (`async*` and `yield`)

```dart
Stream<int> countStream() async* {
  for (var i = 1; i <= 5; i++) {
    await Future.delayed(const Duration(seconds: 1));
    yield i; // Emits value into the Stream
  }
}
```

### Stream Types

| Stream Type | Characteristics | Use Cases |
| :--- | :--- | :--- |
| **Single-Subscription** | Allows only one listener over its entire lifecycle. Buffers events if listened to late. | File I/O, single download tasks. |
| **Broadcast** | Allows multiple concurrent listeners. Listeners receive events emitted after subscribing. | Firebase real-time updates, WebSockets, sensor feeds, BLoC state changes. |

### Common Stream Sources in Flutter
- WebSocket incoming message streams
- Firebase Firestore/Realtime Database listeners
- Connectivity and battery state changes
- Geolocation coordinate feeds
- BLoC / Reactive state updates

> **Flutter Best Practice**: Never instantiate a new `Stream` directly inside a widget's `build()` method. Frequent rebuilds will recreate and restart the stream. Always manage streams inside a `StatefulWidget` or an external state controller (e.g., BLoC, Riverpod, ViewModel).

---

## 8. `StreamSubscription` and Memory Leaks

When manually listening to a `Stream`, store the returned `StreamSubscription` and cancel it when the lifecycle finishes.

```dart
class SensorMonitorWidget extends StatefulWidget {
  const SensorMonitorWidget({super.key});

  @override
  State<SensorMonitorWidget> createState() => _SensorMonitorWidgetState();
}

class _SensorMonitorWidgetState extends State<SensorMonitorWidget> {
  StreamSubscription<int>? _subscription;

  @override
  void initState() {
    super.initState();
    _subscription = countStream().listen(
      (data) => print('Data received: $data'),
      onError: (error) => print('Stream error: $error'),
      onDone: () => print('Stream closed'),
    );
  }

  @override
  void dispose() {
    // Crucial: Always cancel subscriptions to prevent memory leaks and unexpected callbacks
    _subscription?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return const Placeholder();
  }
}
```

---

## 9. Isolates — Handling CPU-Heavy Work

Dart executes all code in **isolates**. Each isolate has its own:
- Separate allocated memory heap
- Event loop
- Execution context

Isolates communicate via message passing without shared memory, preventing lock contention and race conditions.

### Comparison: Async vs Isolates

| Feature | Asynchronous Programming (`Future`, `async`/`await`) | Isolates (`compute`, `Isolate.run`) |
| :--- | :--- | :--- |
| **Primary Purpose** | Coordinates operations that complete later | Executes intensive Dart computation in parallel |
| **Best For** | I/O (network requests, database reads, file access) | CPU-bound operations (parsing, image editing, encryption) |
| **Parallel Execution** | No (single-threaded time slicing) | Yes (executes on a separate OS thread/core) |
| **Primitives** | `Future`, `Stream`, `async`, `await` | `Isolate`, `Isolate.run`, `compute` |

### Using `compute` in Flutter

```dart
import 'dart:convert';
import 'package:flutter/foundation.dart';

// Top-level or static function suitable for isolate execution
List<dynamic> parseLargeJson(String responseBody) {
  return jsonDecode(responseBody) as List<dynamic>;
}

Future<List<dynamic>> loadAndParseData(String rawJson) async {
  // compute offloads parsing to a background isolate
  return compute(parseLargeJson, rawJson);
}
```

### When to Use Isolates
- Large JSON parsing (e.g., payloads > 1 MB)
- Image manipulation, resizing, and filters
- Complex mathematical transformations and simulations
- Encryption, hashing, or file compression/decompression

---

## 10. The Event Loop and Flutter UI Performance

Flutter targets smooth rendering at:
- **60 FPS**: $\approx 16.67\text{ ms}$ per frame
- **120 FPS**: $\approx 8.33\text{ ms}$ per frame

### Avoiding UI Jank
- Adding `async` to a CPU-intensive function **does not** prevent UI jank—synchronous calculation still occupies the main isolate event loop.
- If synchronous Dart code blocks the main isolate for longer than the frame window, the frame drops, resulting in **jank**.
- **Rule of thumb**: Keep main isolate tasks lightweight. Offload all intensive CPU work to worker isolates using `Isolate.run()` or `compute()`.
