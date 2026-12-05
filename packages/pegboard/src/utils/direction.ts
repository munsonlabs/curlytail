/** Whether `element` is laid out right to left: its `dir`, an ancestor's, or `BaseApp`'s. */
export const isRightToLeft = (element: Element | null | undefined): boolean => !!element && getComputedStyle(element).direction === 'rtl'

/** An arrow key as read along a line of text: right to left, ArrowLeft goes toward the end and ArrowRight the start. */
export const keyAlongText = (key: string, rightToLeft: boolean): string =>
  !rightToLeft ? key : key === 'ArrowLeft' ? 'ArrowRight' : key === 'ArrowRight' ? 'ArrowLeft' : key
