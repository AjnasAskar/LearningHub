# Flutter Lesson: How Flutter Draws the Screen

## What is a frame?

A screen does not show moving pictures. It shows still pictures, very quickly, like a flipbook. Each still picture is called a **frame**.

- Most phones show **60 frames per second (fps)**.
- Many newer phones show **90 or 120 fps**.

At 60 fps, Flutter has about **16 milliseconds** to produce each frame. At 120 fps, only about **8 milliseconds**. If it takes longer, a frame is missed and the app looks stuttery. This is called **jank**.

---

## Who says "draw now"?

The device screen sends a regular signal called **VSync** (vertical sync), meaning "I'm ready for the next picture." The Embedder passes this signal to the Engine, which tells the Framework to start a new frame.

Flutter only does work when something has changed. If nothing on screen is changing, no new frame is produced, which saves battery.

---

## The rendering pipeline

Each frame goes through these steps, in order:

```
 User input / Timers
        │
        ▼
 1. Animate   ── update animation values
        │
        ▼
 2. Build     ── widgets → elements           (Widget & Element trees)
        │
        ▼
 3. Layout    ── calculate sizes & positions  (RenderObject tree)
        │
        ▼
 4. Paint     ── record drawing commands      (RenderObject tree)
        │
        ▼
 5. Composite ── combine into layers          (Layer tree)
        │
        ▼
 6. Rasterize ── turn layers into pixels      (Engine, on GPU)
        │
        ▼
     Screen
```

Steps 1 to 5 happen in the **Framework (Dart)**. Step 6 happens in the **Engine (C++)**. Let's go through each one.

---

## Step 0: Something triggers a change

A new frame is needed when something changes, for example:

- You call `setState()`.
- The user scrolls or taps.
- An animation is running.
- Data arrives from the internet.

Flutter does not redraw everything. It marks only the affected parts as **"dirty"**, meaning "needs work." There are three kinds of marks:

| Mark | Meaning |
|---|---|
| `markNeedsBuild` | This Element must rebuild its widgets |
| `markNeedsLayout` | This RenderObject must recalculate size/position |
| `markNeedsPaint` | This RenderObject must redraw |

Then, on the next VSync, Flutter processes only the dirty parts.

---

## Step 1: Animate

If any animations are running, Flutter updates their values first. For example, an animation moving a box from left to right calculates: "At this moment, the box should be at 47% of the way."

Animations are driven by a **Ticker**, which ticks once per frame.

---

## Step 2: Build

This is what you learned in Lessons 2 and 3:

1. Flutter visits every dirty Element.
2. It calls `build()` to get new widgets.
3. It compares old and new widgets (same type and key → reuse).
4. It updates the Element tree, and changes properties on RenderObjects where needed.

At the end of this step, the RenderObject tree reflects the latest UI description. But nobody knows yet how big things are or where they go. That's the next step.

---

## Step 3: Layout

Layout answers two questions for every RenderObject: **How big am I?** and **Where are my children?**

Flutter's layout follows one famous rule. Please memorize it:

> **Constraints go down. Sizes go up. Parent sets position.**

**Constraints go down.** The parent tells the child: "You may be between this minimum and this maximum width and height." These limits are called **BoxConstraints**.

**Sizes go up.** The child picks its own size within those limits and tells the parent.

**Parent sets position.** The parent then decides where to place the child (the child does not choose its own position).

### Example

```dart
Center(
  child: Container(width: 100, height: 50, color: Colors.blue),
)
```

Imagine the screen is 400 × 800:

1. **Screen to Center:** "You can be up to 400 × 800." *(constraints down)*
2. **Center to Container:** "You can be anything from 0 to 400 wide, 0 to 800 tall." *(constraints down)*
3. **Container:** "I want 100 × 50." That fits the limits, so it reports 100 × 50. *(size up)*
4. **Center:** "My child is 100 × 50, so I'll place it at the middle: x = 150, y = 375." *(parent sets position)*

### Why this is fast

Each RenderObject is visited only once per layout pass, going down and coming back up. Many other UI systems measure things multiple times. Flutter's single pass is a big reason it is quick.

Also, Flutter uses **relayout boundaries**: if a child's size cannot affect its parent, a change inside that child does not force the parent to redo layout. The work stays local.

### A common beginner error explained

You may have seen this error: **"Vertical viewport was given unbounded height."** It happens when, for example, you put a `ListView` inside a `Column`. The Column tells its children "you can be as tall as you want" (no maximum), and a `ListView` also wants to be as tall as possible. Nobody sets a limit, so layout fails.

The fix is to give it a limit, for example by wrapping it in `Expanded` or a `SizedBox` with a height. Now you know why that fix works: it adds a constraint going down.

---

## Step 4: Paint

Now every RenderObject knows its size and position, so it can draw itself.

Each RenderObject has a `paint` method that receives a **Canvas**. It records drawing commands such as "draw a rectangle here," "draw this text there," or "draw this image."

**Important:** at this point no pixels are produced yet. Flutter only records a list of drawing instructions, like writing down a recipe before cooking.

Painting happens in tree order: a parent paints first, then its children paint on top of it.

### Repaint boundaries

If a small part of the screen changes (for example, a spinning loader), redrawing the whole screen would be wasteful. A `RepaintBoundary` puts part of the tree into its own separate layer, so it can be repainted alone. Many built-in widgets, like scrolling lists, already use this automatically.

```dart
RepaintBoundary(
  child: MySpinningLoader(),
)
```

---

## Step 5: Composite

The painting results are organized into a **Layer tree**. This is the fourth tree in Flutter, which I hinted at last lesson.

Layers are like transparent sheets stacked on top of each other. Some layers hold drawings, while others apply effects to everything below them, such as:

- **transform** (move, rotate, scale)
- **opacity** (see-through)
- **clipping** (cut to a shape)

The Framework then sends the finished Layer tree to the Engine. This is called **compositing**, and it is the moment the work moves from Dart to C++.

---

## Step 6: Rasterize

Now the Engine takes over. It uses its graphics library (Skia, or the newer **Impeller**) and the device's GPU to turn the layers and drawing commands into real pixels. Then the Embedder hands the finished picture to the screen.

We will study this step in depth in Lesson 7.

---

## Two threads working together

Flutter splits this work across two main threads, like two workers on an assembly line:

| Thread | Language | Does |
|---|---|---|
| UI thread | Dart | Animate, Build, Layout, Paint, Composite |
| Raster thread | C++ (Engine) | Rasterize on the GPU |

While the raster thread turns frame 1 into pixels, the UI thread can already prepare frame 2. This overlap keeps things smooth.

### Where does jank come from?

- If your `build` methods are heavy, or you do slow work (like parsing a big JSON file) on the UI thread, the **UI thread** misses its deadline.
- If your visuals are very complex (many shadows, blurs, clips), the **raster thread** misses its deadline.

Flutter DevTools shows both threads in its performance view, so you can see which one is slow.

---

## The full journey of one tap

Let's put everything together. The user taps a "+" button on a counter:

1. The Embedder receives the touch and passes it to the Engine, then the Framework.
2. Hit testing on the RenderObject tree finds the button. Its `onPressed` runs.
3. Your code calls `setState()`, which marks the Element dirty.
4. On the next VSync, a frame begins.
5. **Build:** the counter's `build` runs and creates `Text('Count: 2')`. The Element is reused, and the RenderParagraph gets the new text.
6. **Layout:** the text may have a new width, so its size is recalculated.
7. **Paint:** the text records new drawing commands.
8. **Composite:** layers are updated and sent to the Engine.
9. **Rasterize:** the GPU turns it into pixels.
10. The new number appears on screen, all in a few milliseconds.

---

## Key points to remember

- A **frame** is one still picture. Flutter aims for 60 to 120 per second (about 16 or 8 ms each).
- **VSync** signals when to start a frame. Only dirty parts are processed.
- Pipeline: **Animate → Build → Layout → Paint → Composite → Rasterize**.
- Layout rule: **Constraints go down, sizes go up, parent sets position.**
- Paint **records** drawing commands; it does not produce pixels.
- The **Layer tree** is handed from the Framework to the Engine.
- The **UI thread** (Dart) and **raster thread** (Engine) work in parallel. Slow work on either one causes jank.