<script setup>
import Callout from '../components/Callout.vue'
import CodeBlock from '../components/CodeBlock.vue'
import FileTree from '../components/FileTree.vue'
import FinishLine from '../components/FinishLine.vue'
import Step from '../components/Step.vue'

const tutorial = `curlytail (the tutorial branch)/
  workspace/       ← your Curlytail, laid out as the prototype is: you write everything here
  tests/           ← each milestone's finish line (m01.spec.js, …)
  solutions/       ← a whole repo for each milestone (m01/, m02/, …), to peek at when stuck
  site/            ← this site`

const grows = `workspace/                       the prototype's repo, lighter
  package.json                   its workspaces, as the real root's
  packages/
    core/                        @curlytail/core: the engine (chapters 1 to 11)
      src/
        index.ts                 what an app uses
        editing.ts               what an editor uses
        blocks/builtin/          Stack, Text, Button, Repeat, Card…
        definitions/             paths, matching, variants, validation, reading old JSON
        kit/                     createKit, defineSource, provideKit
        render/                  <Widget> and what draws it
        theme/                   tokens and themes
        library/                 publishing and loading a library
        formats/                 versions
    editor/                      @curlytail/editor: the editor (chapter 12)
  apps/
    studio/                      the studio you run (chapter 12)
  examples/
    stories/                     an app that uses it all (chapter 10)
      packages/kit/              its kit: sources and blocks
      apps/feed/                 its page, drawing a published library`

const install = `npm install
npm run dev        # this site, at http://localhost:5300`

const corePackage = `{
  "name": "@curlytail/core",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "exports": { ".": "./src/index.ts", "./editing": "./src/editing.ts" },
  "peerDependencies": { "vue": ">=3" }
}`

const index = `// @curlytail/core: what an app uses. Chapter 1 starts here.
export {}`

const editing = `// @curlytail/core/editing: what an editor uses beside it.
export {}`

const files = [
  { path: 'workspace/package.json', change: 'same', note: 'there already' },
  { path: 'workspace/packages/core/package.json', change: 'same', note: '@curlytail/core' },
  { path: 'workspace/packages/core/src/index.ts', change: 'same', note: 'for apps' },
  { path: 'workspace/packages/core/src/editing.ts', change: 'same', note: 'for editors' },
]
</script>

<template>
  <p>
    Curlytail, rebuilt from its prototype (<code>curlytail-prototype</code>), draws an app’s widgets from <strong>JSON</strong>. A widget (a story card, a live score, a sign-up box) is a
    tree of blocks written as data. The app plugs in what those blocks read, its own data and actions, and
    <code>&lt;Widget&gt;</code> draws it. Because a widget is only data, an editor can change it, a server can publish it,
    and an app can show the new version without a release of its own.
  </p>
  <p>
    You’re going to build it yourself, from an empty repo. Not a toy that only looks like it: the same packages and package
    names, the same folders and files, the same JSON and function names, only lighter. When you’re done, your repo is a
    small Curlytail laid out as the prototype, the full product it’s rebuilt from, so growing it is adding features to files
    you already have.
  </p>

  <Callout kind="why" title="How this tutorial works">
    <p>
      Every chapter is a <strong>milestone</strong>. It starts with a problem, builds the answer in small steps (each
      showing only the new lines), and lets you poke a live version of it. Then it’s <strong>your turn</strong>: it lists
      the files to make or change, you build them in your repo, and the milestone’s tests tell you when you’re done. Last,
      you meet the real file in the prototype and see what it adds.
    </p>
  </Callout>

  <h2>Setting up</h2>

  <Step :n="1" title="Know your way around">
    <p>This tutorial’s repo has four parts. Everything you write goes in <code>workspace</code>:</p>
    <CodeBlock :code="tutorial" lang="sh" file="curlytail-tutorial" :numbers="false" />
  </Step>

  <Step :n="2" title="See where your repo is going">
    <p>
      <code>workspace</code> is laid out as the prototype’s repo is: packages under <code>packages/</code>, the apps you run
      under <code>apps/</code>, and an example app under <code>examples/</code>. By the last chapter it looks like this,
      every folder named as the prototype names it:
    </p>
    <CodeBlock :code="grows" lang="sh" file="workspace, by chapter 12" :numbers="false" />
    <Callout kind="tip">
      <p>
        Open the prototype’s repo beside this one at any point: <code>packages/core/src</code> there has the same folders as
        yours, with more in each. That’s the point: you can always find the real version of what you just built.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="Install, and open this site">
    <CodeBlock :code="install" lang="sh" file="terminal" :numbers="false" />
    <p>You’re reading it, so that part’s done. Keep the terminal open: you’ll run each milestone’s check in it.</p>
  </Step>

  <Step :n="4" title="Meet @curlytail/core">
    <p>
      Your repo starts with one package, <code>@curlytail/core</code>, and two entries: <code>index.ts</code> for what an
      app uses, and <code>editing.ts</code> for what only an editor uses. Curlytail keeps the two apart so an app’s readers
      never download the editor’s code.
    </p>
    <CodeBlock :code="corePackage" lang="json" file="workspace/packages/core/package.json" />
    <CodeBlock :code="index" file="workspace/packages/core/src/index.ts" />
    <CodeBlock :code="editing" file="workspace/packages/core/src/editing.ts" />
    <p>
      The tests import your code by those names, <code>@curlytail/core</code> and <code>@curlytail/core/editing</code>,
      exactly as an app does. Vue is the only library you’ll use, as Curlytail does: what you need, you write.
    </p>
    <p>
      Curlytail is TypeScript. Each chapter’s code is the prototype’s JavaScript, ported: write it as <code>.ts</code> (a
      component as <code>&lt;script setup lang="ts"&gt;</code>), type what it takes and gives as you go, and keep a shape
      more than one file shares in <code>src/types/</code>. Imports inside a package have no extension.
    </p>
  </Step>

  <FileTree :files="files" title="Your repo, now" />
  <FinishLine :milestone="0" />

  <p>
    Milestone 0 only checks your two entries load, so it’s green already. From chapter 1, each check fails first, and stays
    red until you’ve built what it asks for. That’s the loop: read, build, run the check, compare.
  </p>
</template>
