# ai/src/types

The module's shared types: the app's examples for the AI's rules (`AiGuide`), a library's score for some data
(`LibraryScore`), and what each kind of answer is asked for with, answers in and is held to: new widgets
(`NewWidgetsAsked`, `WidgetsAnswer`, `NewWidgetsChecked`, `NewWidgetsPassed`), a layout (`NewLayoutAsked`,
`LayoutAnswer`, `NewLayoutChecked`, `SlotChanges`) and a block (`AskingForBlock`, `BlockRequest`, `BlockAnswer`,
`BlockTried`, `MadeBlock`). Of a studio's server, only what its server part uses (`AiRouter`), so it imports no host and no other module. In the studio, an AI's call (`AiCall`, `CallOptions`) and a connection (`AiAddress`, `ConnectionStatus`).
