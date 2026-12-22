import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { validateDefinition } from '@curlytail/core/editing'
import { EXAMPLE_APP } from '../src/exampleApp'
import LandingPhone from '../src/markdown/LandingPhone.vue'
import LandingSteps from '../src/markdown/LandingSteps.vue'
import LandingWidget from '../src/markdown/LandingWidget.vue'
import { kit } from '../src/sample/kit'
import recipeCard from '../src/sample/recipe-card.json'

describe('the recipe card in how it works', () => {
  it('is a widget its kit draws as written', () => {
    expect(validateDefinition(kit, recipeCard)).toEqual([])
  })

  it('is drawn live, medium and in the page’s scheme, and switches to the variant and scheme picked', async () => {
    const card = mount(LandingWidget, { attachTo: document.body })
    await flushPromises()
    const widget = () => card.get('[data-widget="recipe-card"]')
    const radio = (label: string) => card.findAll('[role="radio"]').find((each) => each.text() === label)!
    expect(card.findAll('[data-widget="recipe-card"]')).toHaveLength(1)
    expect(widget().attributes('data-variant')).toBe('base')
    expect(widget().text()).toContain('Buttermilk pancakes')

    await radio('Wide').trigger('click')
    expect(widget().attributes('data-variant')).toBe('wide')

    await radio('Narrow').trigger('click')
    expect(widget().attributes('data-variant')).toBe('narrow')

    await radio('Dark').trigger('click')
    expect(widget().attributes('data-scheme')).toBe('dark')

    await radio('JSON').trigger('click')
    expect(card.find('[data-widget]').exists()).toBe(false)
    expect(card.get('.prose-code').text()).toContain('"id": "recipe-card"')
    card.unmount()
  })
})

describe('how it works', () => {
  it('shows the first step, and the step picked in its place', async () => {
    const steps = mount(LandingSteps, { attachTo: document.body })
    const shown = () => steps.findAll('.landing-steps-panel[data-shown]').map((panel) => panel.attributes('aria-label'))
    expect(shown()).toEqual(['A widget is JSON'])

    await steps
      .findAll('.landing-steps-item')
      .find((item) => item.text().includes('Give Curlytail your kit'))!
      .trigger('click')
    expect(shown()).toEqual(['Give Curlytail your kit'])
    expect(steps.get('.landing-steps-item[aria-checked="true"]').text()).toContain('Give Curlytail your kit')
    steps.unmount()
  })
})

describe('the hero’s phone', () => {
  afterEach(() => vi.unstubAllGlobals())

  // The app's install naming its studio, and that studio answering `status` for the library's index.
  const studioAnswers = (status: number) =>
    vi.stubGlobal('fetch', async (url: string) =>
      url.endsWith('/curlytail/app.json') ? Response.json({ studio: 'https://studio.example.com' }) : new Response('{}', { status }),
    )

  it('keeps a quiet placeholder, and no frame of the app, while its library has nothing live', async () => {
    studioAnswers(404)
    const phone = mount(LandingPhone)
    await flushPromises()
    expect(phone.find('.landing-phone-app').exists()).toBe(false)
    expect(phone.find('.landing-phone-waiting .base-skeleton').exists()).toBe(true)
    phone.unmount()
  })

  it('frames the app once its library is live, the placeholder there until the frame has loaded', async () => {
    studioAnswers(200)
    const phone = mount(LandingPhone)
    await flushPromises()
    const app = phone.get('.landing-phone-app')
    expect(app.attributes('src')).toBe(EXAMPLE_APP)
    expect(phone.find('.landing-phone-waiting').exists()).toBe(true)
    await app.trigger('load')
    expect(phone.find('.landing-phone-waiting').exists()).toBe(false)
    phone.unmount()
  })
})
