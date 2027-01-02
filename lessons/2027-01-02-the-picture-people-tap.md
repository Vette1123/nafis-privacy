# The picture people tap

**What.** The phone picture on the feature and index pages is a link: to the install page on a computer, to the phone's own store on a phone. Its taps are filed under `data-place="shot"`.

The English pages show the English app now (`go-img/<name>-en-*`), and the install page's small card says the price its picture shows.

**Mistakes**
- The pictures are 480 x 1002 and the pages reserved 983 or 985. Hadeed's test named that mistake in a comment, and it was never fixed here.
- Nobody had reported it here. It was found on Rafiq's pages, which use the same template, and 14 pages here had it too.

**Rules**
- `.shot a` is in the selector of `partials/header.js` that sends Download to the store. A new way to the install page goes there too.
- A fault found on one app site is looked up on the other two the same day.
