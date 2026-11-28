# Flutter & Dart Fundamentals

---

## 1. Variables and Type System

Dart is a statically typed language with type inference. Standard built-in types include `int`, `double`, `String`, and `bool`.

### Type Declaration & Inference

- **Static Types**: Explicitly declare types for clarity and compile-time safety.
  ```dart
  int age = 25;
  double price = 19.99;
  String name = 'Flutter';
  bool isActive = true;
  ```

- **`var` (Type Inference)**:
  - `var` is not a data type; it instructs the Dart compiler to infer the type from the initial value.
  - Once assigned, the variable's type is **locked** and cannot be changed.
  ```dart
  var count = 10; // Inferred as int
  // count = 'ten'; // Compile-time error: A value of type 'String' can't be assigned to a variable of type 'int'.
  ```

- **`dynamic`**:
  - Turns off static analysis for that variable.
  - Can be reassigned to any type at runtime and any method can be called on it without compiler warnings, which introduces the risk of runtime crashes.
  ```dart
  dynamic value = 'Hello';
  value = 42; // Allowed
  value.nonExistentMethod(); // Compiles fine, but crashes at runtime (NoSuchMethodError)
  ```

- **`Object` / `Object?`**:
  - `Object` (or `Object?` for nullable values) is the root class of all Dart classes.
  - Like `dynamic`, it can hold values of any type.
  - Unlike `dynamic`, it enforces static type safety—you can only call methods defined on `Object` unless you check or cast the type first.
  ```dart
  Object data = 'Dart';
  // print(data.length); // Compile-time error: The getter 'length' isn't defined for the class 'Object'.

  if (data is String) {
    print(data.length); // Type promotion: safe to call String methods
  }
  ```

---

### `final` vs `const`

Both `final` and `const` prevent reassignment, but they have distinct compile-time and memory characteristics:

| Feature | `final` | `const` |
| :--- | :--- | :--- |
| **Resolution Time** | Runtime | Compile-time |
| **Immutability** | Shallow (reference locked) | Deep (completely frozen) |
| **Memory Allocation**| Separate memory location for identical values | Canonicalized (reuses exact same memory address) |

```dart
// final: Evaluated at runtime
final DateTime now = DateTime.now();

// Shallow immutability: reference cannot change, but contents can mutate
final finalList = [1, 2, 3];
finalList.add(4); // Allowed!

// const: Must be known at compile-time
const double pi = 3.14159;

// Deep immutability: the collection and its items are frozen
const constList = [1, 2, 3];
// constList.add(4); // Unsupported operation: Cannot add to an unmodifiable list

// Memory reuse (Canonicalization)
final a = [1, 2];
final b = [1, 2];
print(identical(a, b)); // false (different memory locations)

const x = [1, 2];
const y = [1, 2];
print(identical(x, y)); // true (reuses exact same memory address)
```

---

## 2. Null Safety

Dart uses sound null safety, meaning types are non-nullable by default. A variable cannot contain `null` unless explicitly marked as nullable with `?`.

```dart
String nonNullable = 'Hello';
// nonNullable = null; // Compile-time error

String? nullable = 'Hello';
nullable = null; // Allowed
```

### Null-Aware Operators

- **`?.` (Null-aware access)**: Accesses a property or method only if the target is non-null.
  ```dart
  String? title;
  int? length = title?.length; // Returns null if title is null without throwing an exception
  ```

- **`??` (Null-coalescing / Fallback)**: Provides a default fallback value if the left expression evaluates to `null`.
  ```dart
  String? username;
  String displayName = username ?? 'Guest'; // 'Guest'
  ```

- **`??=` (Null-aware assignment)**: Assigns a value only if the variable is currently `null`.
  ```dart
  int? count;
  count ??= 5; // count becomes 5
  count ??= 10; // count remains 5
  ```

---

## 3. Object-Oriented Programming (OOP)

Dart supports full object-oriented programming with classes, inheritance, abstraction, and polymorphism.

### Named Parameters

Named parameters improve readability, support optional or required values, and are the foundation of Flutter widget constructors.

```dart
class Employee {
  final String name;
  final int experience;

  Employee({
    required this.name,
    required this.experience,
  });
}

// Usage:
final emp = Employee(name: 'Alice', experience: 5);
```

### Inheritance & Super Parameters

Child classes extend parent classes. Dart's `super` parameter syntax streamlines forwarding constructor arguments to the superclass.

```dart
class Manager extends Employee {
  final String department;

  Manager({
    required super.name,
    required super.experience,
    required this.department,
  });
}

// Usage:
final manager = Manager(
  name: 'Bob',
  experience: 10,
  department: 'Engineering',
);
```

---

## 4. Collections

Dart provides three core collection types:

### 1. `List` (Ordered Collection)
An indexable, ordered sequence of elements.
```dart
List<String> fruits = ['Apple', 'Banana', 'Orange'];
fruits.add('Mango');
print(fruits[0]); // Apple
```

### 2. `Set` (Unique Collection)
An unordered collection of unique items. Duplicate entries are automatically excluded.
```dart
Set<int> uniqueNumbers = {1, 2, 3, 3, 4};
print(uniqueNumbers); // {1, 2, 3, 4}
```

### 3. `Map` (Key-Value Collection)
A collection of key-value pairs where keys must be unique.
```dart
Map<String, dynamic> user = {
  'id': 101,
  'name': 'John Doe',
  'isAdmin': true,
};
print(user['name']); // John Doe
```
