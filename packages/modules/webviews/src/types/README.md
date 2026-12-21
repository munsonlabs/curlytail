# webviews/src/types

The module's shared types:

- a webview as an app declares it (`AppWebview`);
- a webview as a library has it (`Webview`: its `owner`, its library and its page);
- an app with them (`WebviewsApp`).

What a release takes of each (`WebviewParts`) is the editor's `WebviewsContract`, which releases asks for.
