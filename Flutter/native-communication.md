# Flutter Lesson: Talking to Native Code

Flutter draws every pixel itself. That's great for UI, but the phone has many features Flutter cannot draw or reach by itself: the camera, GPS, battery level, Bluetooth, contacts, notifications, and sensors.

These features are offered by the operating system in native languages:

| Platform | Native languages |
|---|---|
| Android | Kotlin or Java |
| iOS and macOS | Swift or Objective-C |
| Windows, Linux | C / C++ |

Your app is written in Dart, so we need a bridge between Dart and native code. Flutter has two kinds of bridge:

1. **Platform channels** (the classic way, since Flutter 1.0)
2. **Direct native interop** (the new way, now stable)

We'll learn both, because you will see both in real projects.

---

## Part A: Platform Channels (the classic way)

### The idea: sending messages

A platform channel works like sending letters through the post office:

1. Dart writes a letter: "Please give me the battery level."
2. The letter is packed into bytes (this packing is called **serialization**, done by a **codec**).
3. The Embedder delivers it to the native side.
4. Kotlin/Swift unpacks it, does the work, and writes a reply: "85."
5. The reply is packed, sent back, and unpacked in Dart.

```
   DART side                                NATIVE side
 ┌──────────────┐    message (bytes)     ┌──────────────────┐
 │ invokeMethod │ ─────────────────────► │ setMethodCall    │
 │ ('getBattery')│                        │ Handler          │
 │              │ ◄───────────────────── │ (Kotlin / Swift) │
 │  await result│    reply (bytes)       │ returns 85       │
 └──────────────┘                        └──────────────────┘
          ▲                                       ▲
          └──── codec packs/unpacks data ─────────┘
```

Both sides find each other using a **channel name**, a simple string like `'samples.flutter.dev/battery'`.

### Three types of channels

| Channel | Use it for | Example |
|---|---|---|
| `MethodChannel` | Calling a function and getting one answer | "Get battery level" |
| `EventChannel` | Receiving a continuous stream of updates from native | GPS location every second |
| `BasicMessageChannel` | Sending simple messages back and forth | Custom messaging |

`MethodChannel` is the one you'll use most.

### Example: getting the battery level

**Dart side:**

```dart
import 'package:flutter/services.dart';

class BatteryService {
  static const _channel = MethodChannel('samples.flutter.dev/battery');

  Future<int?> getBatteryLevel() async {
    try {
      final int level = await _channel.invokeMethod('getBatteryLevel');
      return level;
    } on PlatformException catch (e) {
      print('Failed: ${e.message}');
      return null;
    }
  }
}
```

**Android side (Kotlin), in `MainActivity.kt`:**

```kotlin
class MainActivity : FlutterActivity() {
    private val CHANNEL = "samples.flutter.dev/battery"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, CHANNEL)
            .setMethodCallHandler { call, result ->
                if (call.method == "getBatteryLevel") {
                    val manager = getSystemService(BATTERY_SERVICE) as BatteryManager
                    val level = manager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
                    result.success(level)
                } else {
                    result.notImplemented()
                }
            }
    }
}
```

**iOS side (Swift):** the same idea, with a `FlutterMethodChannel` and the same channel name and method name.

Notice how the two sides connect: **same channel name, same method name** as a string. Nothing checks that they match until the app runs.

### Pigeon: making channels type-safe

Typing method names as strings is risky. If you write `'getBateryLevel'` (a spelling mistake) on one side, you only find out when the app crashes. **Pigeon** is an official tool that solves this: you describe your API once in Dart, and it generates matching Dart, Kotlin, and Swift code for you, with real types instead of strings.

### Plugins: channels in a package

You rarely write channels yourself for common features. Plugins on pub.dev (like `camera`, `geolocator`, `battery_plus`) are packages with Dart code on top and native code underneath. Many big plugins are **federated**, meaning each platform's code lives in its own sub-package.

### The limitations of platform channels

Platform channels worked well for years, but they have real costs:

- **Serialization overhead.** Every call packs and unpacks data. For big data or many calls per second, this is slow.
- **String-based plumbing.** Method names are strings, so mistakes are found at runtime, not when you write code.
- **Always asynchronous.** Every call needs `await`, even for something tiny like reading a setting. You can't get an answer immediately.
- **Lots of repeated code.** You write similar code three times: Dart, Kotlin, and Swift.
- **You can only reach what someone wrapped.** If no plugin exposes the native API you need, you must write the bridge yourself.

---

## Part B: Direct Native Interop (the new way)

### The news

Flutter 3.50 shipped alongside Dart 3.14 on November 11, 2026, and its headline feature is that **direct native interop is now stable**, so you can call between Dart and native platform APIs.

The Flutter team had been working toward this for years. Their original plan was to fix the core weakness of channels: method channels depend on passing messages, where Dart sends native code a message and native code replies with another message carrying the result. The solution they chose was code-generation tools named **FFIgen** and **JNIgen**, which bridge Dart and each platform's native code directly.

### The idea: a direct phone call instead of letters

With channels, Dart sends letters through a post office. With direct interop, Dart makes a direct phone call to the native function. No packing, no unpacking, no post office in the middle.

```
 PLATFORM CHANNELS:
 Dart ──► pack ──► message ──► unpack ──► Kotlin/Swift ──► pack ──► reply ──► unpack ──► Dart

 DIRECT NATIVE INTEROP:
 Dart ──────────────── direct function call ────────────────► native API
      ◄──────────────────────── result ───────────────────────
```

### The tools

There are three main tools:

| Tool | Connects Dart to | How |
|---|---|---|
| `dart:ffi` | C libraries | Built into Dart. FFI means "Foreign Function Interface." |
| FFIgen | C and Objective-C (iOS/macOS APIs) | Reads native header files and generates Dart bindings |
| JNIgen | Java and Kotlin (Android APIs) | Reads Java/Kotlin code and generates Dart bindings through JNI (Java Native Interface) |

In this release, FFIgen for Objective-C and JNIgen for Java and Kotlin became stable, joining FFIgen's support for C, which had already been stable for a long time.

**"Bindings"** just means Dart classes and functions that look like the native ones. You call them like normal Dart code, and underneath they call the real native code.

### What you gain

According to the release, for any native integration you can now skip channel message passing and call platform code directly, including making synchronous calls or calling from background isolates.

In simple English:

- **No serialization**, so it's faster.
- **Synchronous calls are possible.** You can get an answer immediately, without `await`, when the native function is quick.
- **Background isolates** (Dart's version of background threads) can call native code too, so heavy work stays off the UI thread. Remember jank from Lesson 4!
- **Type safety.** Generated code has real types, so mistakes appear in your editor, not at runtime.
- **Access to any native API**, not just the ones a plugin author chose to expose.

### Why synchronous calls became possible

A small architecture detail makes this work. Flutter used to run Dart code on its own UI thread, separate from the platform's main thread. To allow direct calls, the team merged these threads. By Google I/O 2025, this thread-merging work was finished in stable for Android and iOS, was in beta for Windows and macOS, and was still in progress for Linux. That merge is part of why Dart can now call platform APIs directly and get an answer straight away.

### Example: calling C with `dart:ffi`

The simplest form of direct interop is calling a C function. Suppose a C library has:

```c
int add(int a, int b) { return a + b; }
```

In Dart:

```dart
import 'dart:ffi';

// C function signature, and the matching Dart signature
typedef NativeAdd = Int32 Function(Int32, Int32);
typedef DartAdd = int Function(int, int);

final lib = DynamicLibrary.open('libmath.so');
final add = lib.lookupFunction<NativeAdd, DartAdd>('add');

void main() {
  print(add(2, 3));   // 5, called directly and synchronously
}
```

No channel, no `await`, no message. Just a direct call.

### Example idea: calling Android APIs with JNIgen

With JNIgen, you tell the tool which Java/Kotlin classes you want, and it generates Dart classes for them. The result, conceptually, looks like this:

```dart
// Illustrative only: the exact generated names depend on your configuration
final manager = BatteryManager.fromContext(context);
final level = manager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
```

Compare this with the `MethodChannel` example earlier. There is no Kotlin file to write and no channel name to match. Dart calls the Android API almost as if it were Dart code. Please follow the official docs for the exact setup, because generated names depend on your configuration.

### Pigeon gets a new mode

Pigeon, the tool we saw in Part A, is evolving too. There is now a **preview** of a native interop mode for Pigeon, which uses FFIgen and JNIgen underneath to generate type-safe bindings. For multi-platform plugins, this mode takes care of converting data and managing native object lifetimes automatically on iOS, macOS, and Android. Note that this part is still a preview, not stable yet.

---

## Comparing both approaches

| Feature | Platform Channels | Direct Native Interop |
|---|---|---|
| How it works | Sends serialized messages | Calls native functions directly |
| Speed | Slower (packing/unpacking) | Faster (no serialization) |
| Sync calls | No, always async | Yes, possible |
| Background isolates | Limited | Supported |
| Type safety | Strings (unless you use Pigeon) | Generated types |
| Native code to write | Yes, on every platform | Often none; tools generate bindings |
| Maturity | Very mature, used by most existing plugins | Newly stable (Flutter 3.50) |

### Which one should you use?

- **Existing apps and plugins:** platform channels still work and are not removed. You don't have to rewrite everything today.
- **New native integrations,** especially performance-sensitive ones or ones that need sync calls: direct interop is now the recommended direction.
- **Writing a plugin for several platforms:** keep an eye on Pigeon's new interop mode as it matures.
- **Using a C library** (for example, image processing or a database engine): `dart:ffi` with FFIgen.

---

## Bonus: Platform Views (showing native UI)

Channels and interop handle logic and data. But sometimes you need to show a native screen element inside Flutter, like Google Maps or a web view. For that, Flutter has **Platform Views** (`AndroidView` and `UiKitView`), which embed a real native view inside the Flutter widget tree.

On Android, the newest approach is called **Hybrid Composition++**, which embeds native views like maps and web views without the scroll tearing and text-input problems of older modes. It requires Android 14 or higher with Impeller on Vulkan.

---

## Update on Lesson 1: Material and Cupertino

The same release changed something we discussed earlier. Material and Cupertino were part of Flutter's framework layer, but now the standalone `material_ui` and `cupertino_ui` packages are the default for new projects.

Flutter 3.50 formally deprecates the bundled `material.dart` and `cupertino.dart` libraries, and new projects now import `material_ui` by default. So the architecture idea is the same (they sit on top of the Widgets layer), but they now live in separate packages. This makes our earlier lesson clearer: they are optional add-ons, not the core of Flutter.

---

## Key points to remember

- Flutter needs a bridge to use phone features written in Kotlin, Swift, or C.
- **Platform channels** send serialized messages. Types: `MethodChannel`, `EventChannel`, `BasicMessageChannel`. They are always async and use string names.
- **Pigeon** generates type-safe channel code.
- **Direct native interop** became stable in Flutter 3.50 (November 2026): Dart calls native APIs directly.
- Tools: `dart:ffi` and **FFIgen** for C and Objective-C, **JNIgen** for Java and Kotlin.
- Benefits: no serialization, sync calls, background isolates, type safety.
- **Platform Views** embed native UI elements, like maps, inside Flutter.

---

## Use Pigeon to avoid runtime error

Pigeon is Flutter's official platform-channel code generation tool. Instead of using string-based MethodChannel communication, developers define a typed API in Dart and Pigeon generates matching Dart, Kotlin, Java, Swift, and Objective-C code. This provides compile-time safety, eliminates method-name mismatches, reduces manual serialization code, and makes platform integration easier to maintain in large applications.

```dart

import 'package:pigeon/pigeon.dart';

@HostApi()
abstract class BatteryApi {
  int getBatteryLevel();
}

```