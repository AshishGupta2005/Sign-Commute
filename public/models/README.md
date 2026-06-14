# SignCommute — TensorFlow.js Model

Place your custom ISL TensorFlow.js model files here:

```
public/models/isl_model/
  model.json          ← Model topology
  group1-shard1of1.bin ← Model weights
```

## How the app loads the model

`lib/gesture-classifier.ts` calls:
```js
tf.loadLayersModel('/models/isl_model/model.json')
```

If the model files are absent, the app automatically falls back to the built-in **rule-based classifier**, which handles the most common ISL gestures without any download.

## Training your own model

1. Collect ISL hand landmark data using the built-in recorder (coming soon).
2. Train a simple MLP on the 63-feature landmark vectors (21 landmarks × xyz).
3. Export with `model.save('downloads://isl_model')` in TF.js.
4. Drop the exported files into this directory.

## Input shape

```
[batch, 63]  — 21 landmarks × (x, y, z) normalised to wrist
```

## Output shape

```
[batch, 38]  — softmax scores for 38 ISL signs (26 alpha + 12 phrases)
```

## Label order

```
A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
HELLO THANK_YOU YES NO PLEASE SORRY HELP WATER FOOD GOOD BAD I_LOVE_YOU
```
