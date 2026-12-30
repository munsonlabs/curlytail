/**
 * The words pegboard's parts say themselves (a close button's name, a list's placeholder), by key: `BaseApp`'s `labels`
 * sets any of them, in an app's own language, and a part's own prop for one wins over it.
 */
export interface Labels {
  close: string
  loading: string
  progress: string
  inputNumberIncrement: string
  inputNumberDecrement: string
  inputNumber: string
  search: string
  comboboxSearch: string
  comboboxEmpty: string
  /** `{term}` is what's typed. */
  comboboxCreate: string
  palette: string
  paletteSearch: string
  paletteEmpty: string
  /** `{pane}` is the pane before the handle, by its label. */
  splitPanesResize: string
  toast: string
  /** `{hotkey}` is the keys that reach them. */
  toaster: string
  toastAction: string
  alignGrid: string
  /** `{count}` is how many more there are. */
  avatarGroupMore: string
  breadcrumb: string
  dashboardMore: string
  dashboardNav: string
  /** `{panel}` is the panel's label. */
  dashboardPanelResize: string
  dashboardSidebarCollapse: string
  dashboardSidebarExpand: string
  dashboardSidebarResize: string
  /** `{name}` is the workspace it's in now: a folded switcher's name. */
  dashboardSwitcher: string
  dashboardSwitcherList: string
  /** `{x}` is where across, `{y}` where down: `start`, `center` or `end`. */
  alignGridCell: string
  back: string
  boxSidesMargin: string
  boxSidesPadding: string
  /** `{property}` is `boxSidesMargin`'s or `boxSidesPadding`'s, `{side}` `top`, `right`, `bottom` or `left`. */
  boxSidesSide: string
  cancel: string
  /** `{axis}` is `x` or `y`, `{at}` where the guide is, in the canvas’s units. */
  canvasRulersGuide: string
  canvasRulersLeft: string
  canvasRulersTop: string
  /** `{label}` is the chart's, `{count}` how many categories, `{low}` and `{high}` its least and greatest values. */
  chartBarSummary: string
  chartCategory: string
  chartEmpty: string
  chartLegend: string
  /** `{label}` is the chart's, `{count}` how many points, `{low}` and `{high}` its least and greatest values. */
  chartLineSummary: string
  /** After a chart's summary, when it has several series: `{series}` is their names. */
  chartSeriesSummary: string
  chartValue: string
  /** `{current}` is the chosen item's tip, `{next}` the next one's label, in lower case. */
  choiceCycle: string
  colour: string
  colourPickerRecent: string
  colourPickerTheme: string
  colourSwatch: string
  /** `{label}` is the button’s own, asked as a question when it has no `question`. */
  confirmButtonQuestion: string
  contextMenuTitle: string
  copied: string
  copy: string
  copyFailed: string
  /** `{device}` is its kind, as `DEVICES` names it. */
  deviceFrameLabel: string
  devicePanelDevice: string
  devicePanelPlatform: string
  /** `{device}` is its kind, as `DEVICES` names it. */
  devicePanelOn: string
  devicePanelFlat: string
  devicePanelTurned: string
  devicePanelTurn: string
  devicePanelSpin: string
  devicePanelZoom: string
  devicePanelFit: string
  devicePanelReload: string
  devicePanelOpen: string
  devicePanelOpenInTab: string
  devicePanelChoices: string
  devicePanelHandle: string
  devicePanelHandleHint: string
  devicePanelPin: string
  devicePanelUnpin: string
  devicePanelOtherSide: string
  dockAddAsTab: string
  /** `{panel}` is the panel’s label, here and in the docks’ others. */
  dockClosePanel: string
  dockDragHint: string
  dockFloat: string
  dockFloatPanel: string
  dockFloatPanelBySelection: string
  dockGroupTabs: string
  /** `{side}` is `left` or `right`, as those labels say it. */
  dockOnEmptySide: string
  dockOnSide: string
  dockPanelOnSide: string
  /** `{above}` and `{below}` are the panels either side of the gap. */
  dockResizeGroups: string
  dockResizeGroupsHint: string
  dockResizeSide: string
  dockResizeSideHint: string
  dockShowPanel: string
  docsMenu: string
  docsMore: string
  docsNext: string
  docsOnThisPage: string
  docsPages: string
  docsPrevious: string
  docsSearch: string
  docsSearchPlaceholder: string
  docsSource: string
  docsTabs: string
  done: string
  fileDropBusy: string
  fileDropChoose: string
  fileDropLabel: string
  gradientAngle: string
  gradientCircle: string
  gradientEllipse: string
  gradientLinear: string
  gradientRadial: string
  gradientShape: string
  /** `{number}` counts from one, `{colour}` is its value; here and in the gradient's other stop labels. */
  gradientStop: string
  gradientStopAdd: string
  gradientStopAt: string
  gradientStopColour: string
  gradientStopPosition: string
  gradientStopRemove: string
  gradientStops: string
  gradientType: string
  gradientUnreadable: string
  inspectorRowMixed: string
  inspectorRowReset: string
  /** `{field}` is the row's `name`, or its `label`. */
  inspectorRowResetField: string
  inspectorRowScrub: string
  issueListNone: string
  layerTreeCollapse: string
  layerTreeExpand: string
  layerTreeLabel: string
  layerTreeName: string
  left: string
  lightDarkClear: string
  lightDarkDark: string
  lightDarkJoin: string
  lightDarkLight: string
  lightDarkSplit: string
  lightDarkSplitLabel: string
  loadErrorTitle: string
  /** A menu's title on a phone, where its trigger has no name to give it. */
  menu: string
  nameIdModalCreate: string
  nameIdModalId: string
  nameIdModalName: string
  nameIdModalPlaceholder: string
  next: string
  promptFieldLabel: string
  promptFieldPlaceholder: string
  promptFieldSend: string
  promptStartersLabel: string
  promptSuggestionsLabel: string
  promptThread: string
  /** `{time}` is how long it's been thinking: `12s`. */
  promptThreadThinking: string
  proseCalloutDanger: string
  proseCalloutNote: string
  proseCalloutTip: string
  proseCalloutWarning: string
  redo: string
  reload: string
  right: string
  save: string
  /** `{what}` is what was being edited: its `what`, or `saveProblemWhat`. */
  saveProblemConflict: string
  /** `{error}` is why. */
  saveProblemFailed: string
  saveProblemWhat: string
  /** `{what}` is the section's `changed`. */
  sectionChanged: string
  selectionPathLabel: string
  /** `{count}` crumbs folded into its menu, `{names}` theirs. */
  selectionPathMore: string
  shadowAdd: string
  shadowBlur: string
  /** `{number}` counts the layers from one; here and in the shadow's other layer labels. */
  shadowBlurName: string
  shadowColour: string
  shadowDrop: string
  shadowFalls: string
  shadowInner: string
  shadowRemove: string
  shadowSpread: string
  shadowSpreadName: string
  shadowUnreadable: string
  shadowXName: string
  shadowYName: string
  skeletonLabel: string
  /** `{label}` is the sparkline's, `{first}` and `{last}` its first and last values. */
  sparklineSummary: string
  skip: string
  startAgain: string
  stepSlider: string
  stop: string
  tourCardEnd: string
  tourCardProgress: string
  tryAgain: string
  widthHandleLabel: string
  commandPalettePlaceholder: string
  fontPicker: string
  fontPickerList: string
  /** `{query}` is what's typed. */
  fontPickerNoMatch: string
  fontPickerPlaceholder: string
  fontPickerSearch: string
  iconPicker: string
  iconPickerLoading: string
  /** `{query}` is what's typed. */
  iconPickerNoMatch: string
  iconPickerNone: string
  iconPickerSearch: string
  iconPickerUse: string
  imagePicker: string
  imagePickerEmpty: string
  imagePickerTitle: string
  imagePickerUpload: string
  /** `{name}` is the image's. */
  imageTilePick: string
  /** `{name}` is the image's. */
  imageTileRemove: string
  insertPanelEmpty: string
  /** `{query}` is what's typed. */
  insertPanelNoMatch: string
  shortcutsSheet: string
  /** `{shortcut}` is the shortcut's label. */
  shortcutsSheetChange: string
  /** After the keys pressed: `{shortcut}` is the label of the one that has them. */
  shortcutsSheetClash: string
  shortcutsSheetPress: string
  /** `{shortcut}` is the shortcut's label. */
  shortcutsSheetRecording: string
  /** `{shortcut}` is the shortcut's label. */
  shortcutsSheetReset: string
  shortcutsSheetResetAll: string
  shortcutsSheetRightClick: string
  theme: string
  /** `{theme}` is the one it's in. */
  themeButton: string
  themeDark: string
  themeLight: string
  /** `{count}` is how many. */
  tokensEditorChanged: string
  /** `{token}` is the token's name. */
  tokensEditorDark: string
  /** `{token}` is the token's name. */
  tokensEditorEdit: string
  tokensEditorFind: string
  /** `{token}` is the token's name, `{scope}` whose tokens they are. */
  tokensEditorFor: string
  /** `{token}` is the token's name. */
  tokensEditorLight: string
  tokensEditorNoMatch: string
  tokensEditorNoneChanged: string
  /** `{token}` is the token's name, or `tokensEditorLight`'s. */
  tokensEditorPick: string
  /** `{token}` is the token's name. */
  tokensEditorReset: string
  /** `{value}` is the theme's own. */
  tokensEditorResetTo: string
  tokensEditorSplit: string
  /** `{token}` is the token's name. */
  tokensEditorSplitToken: string
  undo: string
  /** The group `undoControls`' shortcuts are listed in. */
  undoControlsGroup: string
  undoHistory: string
  undoHistoryStart: string
  versionHistory: string
  versionHistoryCurrent: string
  versionHistoryEmpty: string
  versionHistoryRestore: string
  lineDiff: string
  /** `{count}` is how many lines are folded. */
  lineDiffFolded: string
  lineDiffSame: string
  /** `{row}` is the row, by its label. */
  dataTableCollapseRow: string
  dataTableEmpty: string
  /** `{row}` is the row, by its label. */
  dataTableExpandRow: string
  dataTableSelectAll: string
  /** `{row}` is the row, by its label. */
  dataTableSelectRow: string
  pagination: string
  /** `{page}` is the page shown, `{pages}` how many there are. */
  paginationCompact: string
  paginationNext: string
  paginationNextPage: string
  /** `{page}` is the page's number. */
  paginationPage: string
  paginationPrevious: string
  paginationPreviousPage: string
  /** `{change}` is the change as it's written, `{direction}` up, down or unchanged, as below. */
  statTileChange: string
  statTileDown: string
  statTileFlat: string
  statTileUp: string
  /** `{change}` is the sentence above. */
  statTileBetter: string
  /** `{change}` is the sentence above. */
  statTileWorse: string
}
