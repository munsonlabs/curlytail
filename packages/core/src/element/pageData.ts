export interface PageData {
  data?: unknown
  problem?: string
}

// So a page with no script of its own can give an element its data.
export function pageData(element: Element): PageData {
  const script = element.querySelector(':scope > script[type="application/json"]')
  if (!script) return {}
  try {
    return { data: JSON.parse(script.textContent ?? '') }
  } catch {
    return { problem: `The JSON in <${element.localName}>’s script isn’t JSON` }
  }
}
