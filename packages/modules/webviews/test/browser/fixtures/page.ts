import { listenForPicking } from '@curlytail/releases/channels'

listenForPicking(`${new URLSearchParams(location.search).get('library')}.reels`)
