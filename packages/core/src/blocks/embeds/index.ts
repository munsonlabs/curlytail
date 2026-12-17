import type { Block, HtmlBlockOptions, IframeBlockOptions, TweetBlockOptions } from '../../types'
import Html, { spec as htmlSpec } from './Html.vue'
import Iframe, { spec as iframeSpec } from './Iframe.vue'
import Tweet, { spec as tweetSpec } from './Tweet.vue'
import { withKitProps } from './kitProps'

function addScriptTag(src: string): Promise<void> {
  if (typeof document === 'undefined' || document.querySelector(`script[src="${CSS.escape(src)}"]`)) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = Object.assign(document.createElement('script'), { src, async: true, onload: () => resolve(), onerror: reject })
    document.head.append(script)
  })
}

export const createIframeBlock = ({ heightEvent = 'curlytail:iframe-height' }: IframeBlockOptions = {}): Block =>
  withKitProps(iframeSpec, Iframe, { heightEvent })

export const createHtmlBlock = ({ allowScripts = false, loadScript = addScriptTag }: HtmlBlockOptions = {}): Block =>
  withKitProps(htmlSpec, Html, { kitAllowsScripts: allowScripts, loadScript })

export const createTweetBlock = ({ embed }: TweetBlockOptions = {}): Block => withKitProps(tweetSpec, Tweet, { embed })
