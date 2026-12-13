# 128.computer library

The official songs, sound packs and plugins of [128.computer](https://128.computer), a free place for music written as [Strudel](https://strudel.cc) code with your agent.

To make a song, [set up your agent](https://128.computer/guide/agent) and give it [SKILL.md](https://128.computer/SKILL.md). Use this repository for examples and assets. For a remix, work on a copy and keep the original credits.

Open any song at `https://128.computer/s/<slug>`, or paste the file into any Strudel editor.

- `songs/`: each song is one JavaScript file in Strudel. Open it in 128 Computer, or paste it into any Strudel editor. Liner notes sit beside it as `<slug>.notes.md`.
- `packs/`: each pack's `pack.json` gives its licence, credit and sources, and `strudel.json` (where present) maps its sounds. 128 Computer streams the audio straight from this repository's GitHub Pages, so a pack added here is a pack everyone can use.
- `plugins/` contains effects and instruments loaded with `// @uses <id>`. Each custom face exports one [scene](lib/scene.ts) from `face.js` or `face.jsx`. Declare images from `art/` in that file. See [Anima](plugins/anima/face.js) for a working example. Run `pnpm dev` and `pnpm scene test anima` in a 128 Computer checkout to try it.

## Licences

- Songs: [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt). Remix them, credit the original with `// @from <url>`, and share your remix under the same licence.
- Plugins: [GPL-3.0-or-later](LICENSES/GPL-3.0.txt).
- Packs: the licence in each `pack.json`.

## Contributing

Pull requests are welcome, and plugins most of all: [CONTRIBUTING.md](CONTRIBUTING.md) says how to add one, or submit it from 128 Computer. A maintainer reviews each pull request before it ships to 128.computer. [Extension authoring](https://github.com/128-Computer/studio/blob/main/docs/EXTENSIONS.md) explains plugins and packs. Songs from the community go to [128-Computer/community](https://github.com/128-Computer/community).
