<script setup>
import { solutionFile } from '../files.js'
import Callout from '../components/Callout.vue'
import CheckYourself from '../components/CheckYourself.vue'
import CodeBlock from '../components/CodeBlock.vue'
import CompareReal from '../components/CompareReal.vue'
import FileTree from '../components/FileTree.vue'
import FinishLine from '../components/FinishLine.vue'
import SolutionPeek from '../components/SolutionPeek.vue'
import Step from '../components/Step.vue'
import YourTurn from '../components/YourTurn.vue'
import C20Asking from './parts/C20Asking.vue'

/** Lines `from` to `to` (from 1, both included) of a file of milestone 20's solution, so the code shown is the solution's. */
const lines = (path, from = 1, to = undefined) =>
  solutionFile(20, path)
    .replace(/\n$/, '')
    .split('\n')
    .slice(from - 1, to)
    .join('\n')

const folders = `workspace/packages/
  third-party/ghostwriter/            @munsonlabs/ghostwriter, knowing nothing of Curlytail
    src/asking.ts                     ./asking: askUntilRight, any model, any check
  sdk/src/checks/                     @curlytail/sdk/checks
    describe.ts                       describeKit, a kit as plain JSON
    issues.ts                         formatIssue, a problem as a line
  modules/ai/                         @curlytail/ai, a module like releases
    src/requests/                     ./requests: no Vue, no Node
      asking.ts                       askUntilItFits, Curlytail's three tries
      editSchema.ts                   createWidgetsSchema, an answer's shape from the kit
      newWidgets.ts                   newWidgetsRequest and checkNewWidgets`

const askUntilRight = lines('packages/third-party/ghostwriter/src/asking.ts', 7, 20)
const askUntilItFits = lines('packages/modules/ai/src/requests/asking.ts', 4, 22)
const describeKit = lines('packages/sdk/src/checks/describe.ts', 28, 37)
const formatIssue = lines('packages/sdk/src/checks/issues.ts', 1, 7)
const described = `{
  "blocks": [
    { "type": "Text", "props": {
        "text": { "type": "string", "default": "", "accepts": ["string", "number"] },
        "variant": { "type": "enum", "default": "body", "options": ["title", "body", "caption"] } } },
    ...
  ],
  "sources": [{ "id": "story", "fields": { "title": { "type": "string" }, ... } }],
  "themes": ["light"],
  "tokens": [{ "name": "--w-accent", "default": "#c2410c" }, ...]
}`
const nodeSchema = lines('packages/modules/ai/src/requests/editSchema.ts', 36, 48)
const widgetsSchema = lines('packages/modules/ai/src/requests/editSchema.ts', 67, 78)
const request = lines('packages/modules/ai/src/requests/newWidgets.ts', 14, 23)
const widgetIssues = lines('packages/modules/ai/src/requests/newWidgets.ts', 41, 47)
const checkNewWidgets = lines('packages/modules/ai/src/requests/newWidgets.ts', 54, 63)
const together = `const asked = { kit, widgets: library, samples, sampleKey: (sample) => sample.id }

const result = await askUntilItFits({
  asking: 'Writing the widgets',
  ask: (attempt) => model(newWidgetsRequest({ prompt, ...asked, attempt })),
  check: (answer) => checkNewWidgets(asked, answer),
  onStep: (step) => console.log(step),
})

if (result.passed) save(result.passed.next, result.passed.added)
else say(result.issues)`
const standIn = `// No AI: what the tests ask, and the live part above. It puts right what it was told.
const model = async (request) => {
  const told = request.attempt?.issues.join(' ') ?? ''
  return { widgets: [forecast(told.includes('Marquee') ? 'Text' : 'Marquee')] }
}`

const tour = [
  {
    ticket: '#122',
    title: 'Advice, said once',
    text: 'Past the kit’s checks, an answer that’s otherwise right is sent back once with what would make it better, never refused for it: <code>narrowAdvice</code> (a row leaving text too little room at 280px), <code>spacingAdvice</code> (pieces touching), <code>coverageAdvice</code> (samples nothing draws), <code>repetitionAdvice</code> (pieces worth a component) and <code>splitAdvice</code> (a part drawn twice). <code>scoreLibrary</code> counts a library’s widgets, components, variants and how much of a feed it draws. What a feed is made of, and a spread of it to show a model, is <code>@munsonlabs/feedshape</code>’s. Your <code>describeKit</code> grows the library’s components and the kit’s icons, and the schema a list of edits (<code>createEditSchema</code>) beside whole widgets, with conditions, styles and variants.',
  },
  {
    ticket: '#123',
    title: 'Every kind of answer, held to the kit',
    text: 'New widgets checked in full: the answer’s look held to the kit’s tokens, the order widgets are picked in (one before it mustn’t take all its data) and components made in the same answer. A layout of the library’s widgets (<code>checkNewLayout</code>), refused, not dropped, for a slot naming a widget the library hasn’t got. And a new block, always one web component’s file, held as text to its rules (nothing imported or fetched, nothing of the page touched), then tried, its block held to its spec.',
  },
  {
    ticket: '#124',
    title: 'Answered on your own login',
    text: '<code>@curlytail/ai/node</code>: <code>/api/widgets</code>, <code>/api/generate</code>, <code>/api/sample</code>, <code>/api/layout</code>, <code>/api/blocks</code> and <code>/api/theme</code>, each running <code>claude -p</code> (or Codex) on whoever’s machine it is: no API key, nothing in a file. A model for each job is one line of a table (<code>MODELS</code>); a website is read for its outline, its look as the kit’s tokens and its font files.',
  },
  {
    ticket: '#125',
    title: 'In a Worker, only a forwarder',
    text: 'A studio on Cloudflare has no <code>claude</code> and nobody’s login, so its server part, <code>aiServer()</code>, only hands <code>/api/ai/build</code> on to the Curlytail AI the request names, with the caller’s login.',
    code: `router.post('/build', forwardBuild)\nrouter.post('/build/status', forwardBuild)`,
  },
  {
    ticket: '#126, #127',
    title: 'In the studio',
    text: 'Ask AI in the editor (⌘J): the prompt about the widget open, an element on it or a design attached, its edits held to the kit and applied as one step to undo, kept, discarded or tried again. Match a website in the Theme tab. Settings → AI connects a Curlytail AI by its address and token. An ask box at Home, a library’s overview, its Layouts and its Extensions pages, each with things to start from and the app’s paw walking behind it while it works; a new block tried in a sandboxed frame before Keep.',
  },
  {
    ticket: '#130',
    title: 'A library built headless',
    text: '<code>createBuilder</code> builds a library as the studio’s page would, with no page open: its app loaded where it’s installed (<code>kitFromApp</code>, from <code>@curlytail/builds/node</code>), widgets and a layout asked for with the same requests, checks and tries as yours, saved as whoever asked, and released to Preview. <code>POST /api/build</code> answers with a job at once; <code>/api/build/status</code> says its steps.',
  },
  {
    ticket: '#129, #131, #133, #144',
    title: 'curlytail-ai, the command',
    text: '<code>serve</code>: the AI’s routes on 127.0.0.1 only, a token on every request and only the <code>--origin</code> given answered, through a quick tunnel with <code>--tunnel</code>. <code>mcp</code>: the kit of an installed app as an agent’s tools over MCP (<code>@munsonlabs/mcpline</code>), held to the studio’s checks. <code>eval</code>: a library built for each feed, nothing saved, each scored. Published as one bundle, <code>@curlytail/ai-cli</code>, carrying the packages not on npm yet.',
    lang: 'sh',
    code: `curlytail-ai serve --origin https://studio.example.com\ncurlytail-ai mcp --app https://app.example.com/curlytail\ncurlytail-ai eval https://example.com/feed.json --app https://app.example.com/curlytail`,
  },
  {
    ticket: '#160–#162',
    title: 'A webview’s drafts, in the Page panel',
    text: 'The studio posts the drafts to the webview’s page it frames as they’re edited, and <code>useWebview</code> draws them on <code>?channel=drafts</code>; a release carries the library’s look under the webview’s own, and the drafts name the library’s kept extensions so a widget using one draws as it will once published.',
  },
]

const files = [
  { path: 'packages/third-party/ghostwriter/package.json', change: 'new' },
  { path: 'packages/third-party/ghostwriter/src/asking.ts', change: 'new' },
  { path: 'packages/sdk/package.json', change: 'edit', note: './checks' },
  { path: 'packages/sdk/src/checks/index.ts', change: 'new' },
  { path: 'packages/sdk/src/checks/describe.ts', change: 'new' },
  { path: 'packages/sdk/src/checks/issues.ts', change: 'new' },
  { path: 'packages/modules/ai/package.json', change: 'new' },
  { path: 'packages/modules/ai/src/requests/index.ts', change: 'new' },
  { path: 'packages/modules/ai/src/requests/asking.ts', change: 'new' },
  { path: 'packages/modules/ai/src/requests/editSchema.ts', change: 'new' },
  { path: 'packages/modules/ai/src/requests/newWidgets.ts', change: 'new' },
]

const tasks = [
  {
    id: 'ai-ask-until-right',
    text: 'Make <code>@munsonlabs/ghostwriter</code> with its <code>./asking</code> entry: <code>askUntilRight({ ask, check, retry, refused, tries })</code>, asking until <code>check</code> passes an answer, each try handed what <code>retry</code> made of the last.',
    hint: 'What should it say when every try fails: the first try’s issues, or the last’s? And what if it’s asked to try no times at all?',
  },
  {
    id: 'ai-until-it-fits',
    text: 'Make <code>@curlytail/ai</code> with its <code>./requests</code> entry, and in it <code>askUntilItFits</code>: <code>askUntilRight</code> with <code>MAX_ATTEMPTS</code> (3), the next try told <code>{ answer, issues }</code>, each try said as a step.',
  },
  {
    id: 'ai-describe-kit',
    text: 'Give the SDK a <code>./checks</code> entry: <code>describeKit(kit)</code>, the kit’s blocks with their props and its sources with their fields, each in a fixed order, and <code>formatIssue</code>, a problem as a line.',
    hint: 'Why sort? Think of the same kit described twice, a minute apart, at the start of two prompts.',
  },
  {
    id: 'ai-schema',
    text: 'Write <code>createWidgetsSchema(kit)</code>: a list of widgets whose nodes are only the kit’s blocks, each with only its own props, bound only to its sources’ paths or <code>item</code>, <code>repeat</code> and <code>state</code>.',
  },
  {
    id: 'ai-check',
    text: 'Write <code>newWidgetsRequest</code> and <code>checkNewWidgets</code>: an answer’s widgets admitted, then held to the kit, the library’s ids and the samples, each problem a line naming its widget. Run <code>npm run check 20</code>.',
    hint: 'A widget that passes every check but that no sample matches: what would the studio show of it?',
  },
]

const compareRequests = [
  {
    path: 'requests/asking.js',
    adds: [
      'The same loop, and <code>askingLabel</code>. Your repo split it in two: the loop itself into <code>@munsonlabs/ghostwriter/asking</code>, which knows nothing of Curlytail and could ask a model for anything, and Curlytail’s three tries and words in <code>askUntilItFits</code>, with <code>onRefused</code> for a thread that marks a step failed rather than saying it.',
    ],
  },
  {
    path: 'requests/editSchema.js',
    adds: [
      '<code>createEditSchema</code>, a list of edits to one widget (<code>set</code>, <code>add</code>, <code>remove</code>, <code>move</code>, a variant added or removed, the whole replaced), for the prompt in the editor, beside whole widgets.',
      'A node’s condition, styles, states and slot; a click where its block can be tapped; a widget’s variants and state; and a use of a component made in the same answer, which the schema can’t know the props of, so only the kit’s checks hold it.',
    ],
  },
  {
    path: 'requests/newWidgets.js',
    adds: [
      'From the prompt’s own words, the site to base the widgets on, its look, and when the samples are its feed, what the feed is made of (<code>@munsonlabs/feedshape</code>), a spread of it rather than its first twenty, and a sample for each of the app’s layouts.',
      'The answer’s look held to the kit’s tokens, the order widgets are picked in, components in the same answer counted, and with <code>advise</code>, an answer with nothing wrong sent back once with what would make it better.',
    ],
  },
]

const questions = [
  {
    q: 'Why one loop for the studio and a headless build?',
    a: 'So an answer gets the same tries, told the same things, wherever it’s asked for. Two loops would drift: one would give up sooner, or tell the model less, and a library built headless would come out worse, or differently, than one built in the page, for no reason anyone chose.',
  },
  {
    q: 'Why hold an answer to the kit’s checks rather than trust the schema?',
    a: 'A schema says an answer’s shape, not everything about it: a component made in the same answer, a slot’s rules, a prop’s value against its block, ids no other widget has, a sample to draw it with. And a model may not follow the schema at all. The kit’s checks are what the studio holds every widget to, so an answer kept is one a person could have made.',
  },
  {
    q: 'Why send the problems back rather than ask again from scratch?',
    a: 'Asked again from nothing, a model makes a new answer with new mistakes. Told its answer and what was wrong with it, it can put those right and keep the rest, so each try gets closer, and three is enough.',
  },
  {
    q: 'Why stop at three tries?',
    a: 'Each try is a model’s time, and someone waiting. One that’s still wrong after being told twice is unlikely to get there; better to say what was still wrong, so a person can ask differently.',
  },
  {
    q: 'Why does askUntilRight know nothing of Curlytail?',
    a: 'Asking until an answer passes is the same for any model and any check. Kept apart, it’s tested on its own with numbers and words, and Curlytail’s part is only its tries and how it says them.',
  },
  {
    q: 'Why always a web component for an AI-made block?',
    a: 'A library loads it as any extension, with no framework to match and nothing to build, and its shadow keeps its styles and its DOM apart from the page. One plain file is also what can be checked as text before it’s ever run.',
  },
  {
    q: 'Why refuse a layout naming a widget the library hasn’t got, rather than drop that slot?',
    a: 'Dropping it would leave the page short of what was asked for, and nobody would know. Refused, the model is told and asked again, so the layout that’s kept is whole.',
  },
  {
    q: 'Why put the kit first in the prompt?',
    a: 'It changes least: the same kit, in a fixed order, starts every request, so a model’s cache of the prompt’s start is used again. What changes (the samples, the library, what was asked) comes after.',
  },
  {
    q: 'Why read the site’s CSS as well as its screenshot?',
    a: 'A picture gives a model a feel; the CSS gives the exact colours, fonts and sizes. Read as the kit’s tokens, the look is the site’s own, not a guess at it.',
  },
  {
    q: 'Why can’t a Worker run the AI itself?',
    a: 'There’s no <code>claude</code> command in a Worker, and no one’s login: the AI runs on someone’s machine, on their own account. A Worker can only reach it.',
  },
  {
    q: 'Why is the AI’s server part only a forwarder?',
    a: 'So the studio’s server stays safe in a Worker, importing nothing of Node, and holds no model or key. It hands a build to the Curlytail AI the request names, with the caller’s login, and that builds and saves back as them.',
  },
  {
    q: 'Why apply an AI’s answer through the same apply as a person’s edit?',
    a: 'Then it undoes as one step, is saved, checked and synced as any edit is, and nothing downstream needs to know who made it.',
  },
  {
    q: 'Why is connecting an AI a setting rather than built in?',
    a: 'The AI runs on someone’s own machine, on their login, and a deployed studio hasn’t got one. Each person connects theirs, by its address and token; a studio without one is made by hand as ever.',
  },
  {
    q: 'Why try an AI-written block in a frame before keeping it?',
    a: 'It’s code nobody has read. Run in a sandboxed frame first, it can’t touch the studio’s page, and if it throws or draws nothing, it’s never kept.',
  },
  {
    q: 'Why does each ask box hide when its place’s module is missing?',
    a: 'An ask box for layouts with no layouts module would make something nothing can keep. Each shows only where what it makes has somewhere to go.',
  },
  {
    q: 'Why load the app from where it’s installed rather than from source?',
    a: 'That’s what the studio edits the library with, and what readers have: the kit in the build that’s deployed, whichever folder the command runs from. Source may be newer, older or not there at all.',
  },
  {
    q: 'Why is the login never kept with the job?',
    a: 'A job’s steps are asked about by anyone who can see it; a login kept beside them could be read, or outlive the build. It’s used while the build runs and gone after.',
  },
  {
    q: 'Why listen only on 127.0.0.1 and still want a token?',
    a: 'Only this machine reaches 127.0.0.1, but any page this machine’s browser opens can send it a request. The token is what says the request is the studio’s.',
  },
  {
    q: 'Why answer only the <code>--origin</code> given?',
    a: 'Another site’s page could otherwise run a model on your login. A browser always says which site a request comes from, and a page can’t change it, so only the studio’s pages are answered, even if the token leaked.',
  },
  {
    q: 'Why give an agent the same checks the studio uses?',
    a: 'So an agent’s widget opens in the studio as if it had been made there. A looser check would let in widgets the studio would then refuse to publish.',
  },
  {
    q: 'Why publish drafts, layouts and theme together?',
    a: 'So what’s live never mixes one widget’s new version with an old layout or look. One release is one consistent library, as the studio’s Publish makes it.',
  },
  {
    q: 'Why does <code>eval</code> save nothing?',
    a: 'It compares versions of the rules, not makes libraries: saving would fill a studio with drafts nobody asked for, and a score must not change anything it’s scoring.',
  },
  {
    q: 'Why score several feeds rather than one?',
    a: 'One site can flatter one version of the rules and not another. Across several, a change that helps one feed and hurts the rest shows up.',
  },
  {
    q: 'Why must the bundle carry exactly one Curlytail?',
    a: 'An app’s studio entry is handed Curlytail as a studio’s page hands it its own. A second copy would make blocks and kits from a different module the entry can’t use.',
  },
  {
    q: 'Why carry packages that aren’t on npm yet instead of waiting for them?',
    a: 'So <code>npx @curlytail/ai-cli</code> works now, with nothing else installed. When one is published, its line moves from what’s carried to what’s installed.',
  },
  {
    q: 'Why post a webview’s drafts from the studio rather than have the page read them from the server?',
    a: 'The studio has them as they’re typed, before they’re saved, and the page has no login to read drafts with. Posted, the page shows exactly what’s being edited, and only to the studio framing it.',
  },
  {
    q: 'Why put the library’s look under a webview’s own?',
    a: 'A webview is part of its library’s app: its colours and type are the library’s, with its own on top. Left to its own, a story page would lose the look its feed has, and change the library’s theme wouldn’t reach it.',
  },
  {
    q: 'Why can’t the page load an extension the studio has only as a dev link?',
    a: 'A dev link is a build on a developer’s machine. The page loads extensions by the address a release would name; a dev link isn’t one, so it’s left out until its zip is kept.',
  },
]
</script>

<template>
  <Callout kind="problem">
    <p>
      Asked for a widget, a model answers with JSON that looks right: a block the kit hasn’t got, a prop with a value its
      block won’t take, a path no source gives. Kept as it is, it’s skipped on every reader’s screen. Thrown away, the
      model’s work is lost, and asking again from nothing brings new mistakes.
    </p>
  </Callout>

  <p>
    This chapter is milestone 8: the AI. A model is told exactly what the kit has, a <strong>schema</strong> made from
    it; its answer is <strong>checked</strong> by the kit’s own checks; and one that doesn’t fit is
    <strong>asked again</strong>, told what was wrong, up to three times. Around that loop your repo answers on your own
    login, asks for layouts and blocks too, builds whole libraries with no page open, and gives an agent the kit’s tools.
    You’ll build the loop and what it holds an answer to, with a stand-in for the model: no AI is needed.
  </p>

  <C20Asking />

  <h2>Build it</h2>

  <Step :n="1" title="Where it all goes">
    <p>
      Three packages, one idea each. The loop itself knows nothing of Curlytail; describing a kit is the SDK’s, as
      anything without a screen is; asking for widgets is a module, as releases were.
    </p>
    <CodeBlock :code="folders" lang="sh" file="workspace" :numbers="false" />
  </Step>

  <Step :n="2" title="Asking until right">
    <p>
      Ask, check, and if it won’t do, ask again, handing the next try what went wrong. Nothing here knows what a widget
      is: <code>check</code> says <code>{ passed }</code> or <code>{ issues }</code>, and <code>retry</code> says what
      the next try is told.
    </p>
    <CodeBlock :code="askUntilRight" file="packages/third-party/ghostwriter/src/asking.ts" :numbers="false" />
    <Callout kind="why" title="Why the next try is told">
      <p>
        Asked again from nothing, a model writes a new answer with new mistakes. Handed its own answer and what was wrong
        with it, it puts those right and keeps the rest: each try gets closer.
      </p>
    </Callout>
  </Step>

  <Step :n="3" title="Curlytail’s tries">
    <p>
      The studio’s prompt and a build with no page open ask the same way, so their loop is one function: three tries,
      the next told <code>{ answer, issues }</code>, and each said as a step for whoever’s watching.
    </p>
    <CodeBlock :code="askUntilItFits" file="packages/modules/ai/src/requests/asking.ts" :numbers="false" />
  </Step>

  <Step :n="4" title="The kit, said to a model">
    <p>
      A model can’t read a kit: its blocks are Vue components. <code>describeKit</code> says what it has as plain JSON,
      each list in a fixed order:
    </p>
    <CodeBlock :code="describeKit" file="packages/sdk/src/checks/describe.ts" :numbers="false" />
    <CodeBlock :code="described" lang="json" file="describeKit(kit)" :numbers="false" />
    <p>And a problem the kit finds is said as a line, where it is first:</p>
    <CodeBlock :code="formatIssue" file="packages/sdk/src/checks/issues.ts" :numbers="false" />
  </Step>

  <Step :n="5" title="A schema from the kit">
    <p>
      A model answering in a JSON Schema can only write what it allows. Made from the kit, a node is one of its blocks,
      with that block’s props and no others, an enum one of its options:
    </p>
    <CodeBlock :code="nodeSchema" file="packages/modules/ai/src/requests/editSchema.ts" :numbers="false" />
    <CodeBlock :code="widgetsSchema" file="packages/modules/ai/src/requests/editSchema.ts" :numbers="false" />
  </Step>

  <Step :n="6" title="What’s asked, and what’s kept">
    <p>A request is the prompt and everything it’s answered with, and after the first try, what was wrong:</p>
    <CodeBlock :code="request" file="packages/modules/ai/src/requests/newWidgets.ts" :numbers="false" />
    <p>
      The answer is held to what the studio holds every widget to. First admitted (chapter 17), as anything from outside
      is; then the kit’s own checks, and a sample to draw it with, each problem a line naming its widget:
    </p>
    <CodeBlock :code="widgetIssues" file="packages/modules/ai/src/requests/newWidgets.ts" :numbers="false" />
    <CodeBlock :code="checkNewWidgets" file="packages/modules/ai/src/requests/newWidgets.ts" :numbers="false" />
    <Callout kind="why" title="Why not trust the schema">
      <p>
        A schema says an answer’s shape, not everything about it: a prop’s value against its block, ids no other widget
        has, a sample that draws it. And a model may not keep to it. The kit’s checks are what every widget a person
        makes is held to, so a kept answer is one a person could have made.
      </p>
    </Callout>
  </Step>

  <Step :n="7" title="Together, with a stand-in">
    <p>The three meet in one call. What the model is, is whatever <code>model</code> is:</p>
    <CodeBlock :code="together" file="asking for widgets" :numbers="false" />
    <p>
      So it can be tested with no AI at all. The finish line’s model answers with a block the kit hasn’t got, and once
      told, the right one:
    </p>
    <CodeBlock :code="standIn" file="tests/m20.spec.js" :numbers="false" />
    <Callout kind="tip">
      <p>
        Try it in the live part above: a model that listens is right by its third try; one that never does is given up on
        after three, and nothing is kept.
      </p>
    </Callout>
  </Step>

  <Step :n="8" title="What else your repo has">
    <div class="c20-tour">
      <article v-for="item in tour" :key="item.ticket" class="c20-tour-item">
        <h4 class="c20-tour-title"><span class="c20-tour-ticket">{{ item.ticket }}</span> {{ item.title }}</h4>
        <p class="c20-tour-text" v-html="item.text" />
        <CodeBlock v-if="item.code" :code="item.code" :lang="item.lang ?? 'js'" :file="item.ticket" :numbers="false" />
      </article>
    </div>
    <Callout kind="why" title="Where your repo goes past the prototype">
      <ul>
        <li>The loop is a package of its own, <code>@munsonlabs/ghostwriter/asking</code>, that knows nothing of Curlytail; Curlytail’s part is only its tries and words.</li>
        <li>Asked to try no times at all, it throws a sentence, a mistake in the asking, where the prototype’s fails on its own.</li>
        <li>Each widget is admitted without admit’s own check, as the kit’s checks follow: the prototype’s checks each widget twice.</li>
      </ul>
    </Callout>
    <p>
      That’s milestone 8. Widgets, layouts, a look and blocks are asked for in words, each answer held to the kit before
      it’s kept, and asked again until it fits. What’s left is shipping it: the studio on any host, behind a password, in
      <a href="#/chapter/shipping">chapter 21</a>, the last.
    </p>
  </Step>

  <FileTree :files="files" />
  <YourTurn :tasks="tasks" />
  <FinishLine :milestone="20" />
  <SolutionPeek
    :milestone="20"
    :files="[
      'packages/third-party/ghostwriter/src/asking.ts',
      'packages/modules/ai/src/requests/asking.ts',
      'packages/sdk/src/checks/describe.ts',
      'packages/modules/ai/src/requests/editSchema.ts',
      'packages/modules/ai/src/requests/newWidgets.ts',
    ]"
  />
  <CompareReal :files="compareRequests" root="packages/modules/ai/src" />
  <CheckYourself :questions="questions" />
</template>

<style scoped>
.c20-tour {
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0 1.5rem;
}
.c20-tour-item {
  min-width: 0;
  padding: 0.75rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c20-tour-title {
  margin: 0 0 0.35rem;
  font-size: 0.95rem;
}
.c20-tour-ticket {
  margin-right: 0.35rem;
  padding: 0.05rem 0.45rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 700;
}
.c20-tour-text {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
}
.c20-tour-item :deep(pre) {
  margin-bottom: 0;
}
</style>
