# bridge/src/types

`index.ts` holds the bridge's types:

- a story as the app has it (`Story`), of a `StoryKind`: news, an opinion, live coverage, a video, photos, a podcast,
  an event, a quote, a group of stories, an edition, an advert, an embed, a search and the rest;
- an edition and its download;
- a page of a feed (`FeedPage`): its stories, and where the next is;
- the view the page is shown as (`PageView`): the front page or a timeline;
- what's followed (`Terms`);
- the messages the page sends (`BridgeMessage`), and the updates it's told (`AppUpdate`);
- the ad service an app may give (`AdService`);
- the bridge a page talks to (`Bridge`);
- what the native side puts on the page (`NativeSide`, `window.exampleNative`), and the bridge the page keeps on it
  (`window.exampleBridge`).
