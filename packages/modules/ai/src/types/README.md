# ai/src/types

The module's shared types. Of a studio's server, it has only what its server part uses (`AiRouter`), so it imports no
host and no other module.

- **The app's guide:** its examples for the AI's rules (`AiGuide`).
- **A library's score** for some data (`LibraryScore`).
- **What a check says of an answer** (`Checked`): `{ passed }`, or why it won't do, `{ issues }`.
- **What each kind of answer is asked for with, answers in and is held to:**
  - new widgets: `NewWidgetsAsked`, `WidgetsAnswer`, `NewWidgetsChecked` and `NewWidgetsPassed`;
  - a layout: `NewLayoutAsked`, `LayoutAnswer`, `NewLayoutChecked` and `SlotChanges`;
  - a block: `AskingForBlock`, `BlockRequest`, `BlockAnswer`, `BlockTried` and `MadeBlock`.
- **In the studio:** an AI's call (`AiCall`, `CallOptions`) and a connection (`AiAddress`, `ConnectionStatus`).
- **A build with no studio page open:** what it loads (`BuildApp`), reads and saves (`BuildStudio`), is asked
  (`BuildRequest`), says (`BuildStep`, `BuildPhase`) and makes (`Built`, `BuildJob`). `Loaded` is what's loaded, or why
  not.
- **An agent's tool** (`AgentTool`) and what it answers (`AgentAnswer`).
