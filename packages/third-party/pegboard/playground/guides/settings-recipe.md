# Recipe: a settings page

We'll build a settings page in three steps. Each step is a whole file that runs on its own, and each grows from the one
before it. Put it inside your `BaseApp` ([Start here](#/start-here) shows how): the toast in the last step needs it.

## 1. A card of settings

`Card` is a part of the page with a title, a line under it, and an icon in a tile before it. `variant="raised"` lifts
it off the page.

Each setting is a `BaseFormField` with a control in it. The field names the control for a screen reader, and with
`orientation="horizontal"` its label sits beside the control rather than over it, with its own icon.

<!-- example: ProfileCard.vue wide -->

## 2. More cards

A setting that's on or off is a `BaseSwitch`, its label and description beside it. One picked from a list is a
`BaseSelect`, its `items` the choices. Each is the value's `v-model`, as every part is.

<!-- example: MoreCards.vue wide -->

## 3. Saving, with a toast

The cards go in one `<form>`, so Enter saves too. The page keeps two copies of the settings: what was last saved, and
what's being changed. Save is ready only when the two differ and nothing is wrong.

- A field's `error` says what's wrong under it, and marks it for a screen reader. Clear the @ from the email to see it.
- The Save button's `loading` turns a spinner on it while the settings are sent.
- `useNotify()` shows a toast when they're saved, or says what went wrong when they're not. The toasts are drawn by
  `BaseApp`.

<!-- example: Saving.vue wide -->

Replace `sendToServer` with a call to your own server, and the page is done.

## Where to go next

- `useSynced` saves a value a moment after each change, with no Save button.
- `BaseCheckbox` and `BaseRadioGroup` for more kinds of setting; `BaseTextarea` for longer text.
- `EditorModal` asks before something can't be undone, and `ConfirmButton` asks with a second click.
