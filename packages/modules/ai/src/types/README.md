# ai/src/types

The module's shared types. Of a studio's server, it has only what its server part uses (`AiRouter`), so it imports no
host and no other module.

- **The app's guide:** its examples for the AI's rules (`AiGuide`).
- **A library's score** for some data (`LibraryScore`).
- **A picture** as a model takes one (`Picture`): base64, and what kind it is.
- **The turn before** a follow-up (`TurnBefore`): what was asked, and what the answer did.
- **What a check says of an answer** (`Checked`): `{ passed }`, or why it won't do, `{ problems }`, or what would make it
  better, `{ problems, advice: true }`.
- **What each kind of answer is asked for with, answers in and is held to:**
  - new widgets: `NewWidgetsAsked`, `WidgetsAnswer`, `NewWidgetsChecked` and `NewWidgetsPassed`;
  - a layout: `NewLayoutAsked`, `LayoutAnswer`, `NewLayoutChecked` and `SlotChanges`;
  - a block: `BlockAsked`, `BlockChecking`, `BlockRequest`, `BlockAnswer`, `BlockTried` and `MadeBlock`.
- **In the studio:** an AI's call (`AiCall`, `CallOptions`), a connection (`AiAddress`, `ConnectionStatus`), and the
  studio part's options (`AiStudioOptions`).
- **A build with no studio page open:** what it loads (`BuildApp`), reads and saves (`BuildStudio`), is asked
  (`BuildRequest`), says (`BuildStep`, `BuildPhase`) and makes (`Built`, `BuildJob`).
- **An agent's tool** (`AgentTool`) and what it answers (`AgentAnswer`).
- **What can fail** (`OrProblem`): what was asked for, or `{ problem }`, a sentence saying why there's none.
