# Adding a plugin

Plugins are effects and instruments any song can load with `// @uses <id>`. Anyone can send one. **Nothing ships until a maintainer reviews and merges it**, and that is entirely their call.

## The quickest way

Make the plugin in your songs folder with your agent, then right-click it in 128 Computer and choose **Submit to the library…**. 128 Computer forks this repository to your GitHub account and opens the pull request for you.

## By hand

Add one folder, `plugins/<id>/`. The id is lowercase letters, digits and hyphens, and it is also the folder name.

```
plugins/your-plugin/
  plugin.json   name, version, author, description, licence, examples, what it provides (required)
  index.js      the code (required)
  face.jsx      a rack scene with controls (optional, use face.js for plain JS)
  README.md     a manual (optional)
  art/          .webp, .png or .json art for the face (optional)
```

`plugin.json` must have:

- `id` matching the folder, `name`, `version` as `x.y.z`, `author` and `description`
- `"license": "GPL-3.0-or-later"`, the licence every plugin here uses
- at least one entry in `examples`, a title and a line of song code, so people can hear it
- `provides`, listing the functions, effects, worklets or sounds it adds

[Extension authoring](https://github.com/128-Computer/studio/blob/main/docs/EXTENSIONS.md) walks through a complete plugin with controls, a face and examples. The plugins already here are good models.

## What the check looks for

Every pull request runs **Check plugins**. It reads the files and never runs them. Pull requests from outside the team that fail it are closed with the reason.

- Only `plugins/<id>/` may change. Songs go to [128-Computer/community](https://github.com/128-Computer/community).
- Only the files above, within size limits: 64 KB for each code file, 1 MB for each image, 5 MB for the folder.
- Code may import `react` and files in the same folder. A face can also import `scene` from `../../lib/scene`. See [Anima](plugins/anima/face.js) for a screen that responds to the track audio.
- Plugins never need the network, code built from text (`eval`, `new Function`, dynamic `import()`), the browser's storage or cookies, files on the computer, navigation or devices. Any of these fails the check.
- The clipboard, the page document and other globals are allowed, but the reviewer reads those lines closely.

When it is merged, the plugin appears on [128.computer/plugins](https://128.computer/plugins) with the next release.
