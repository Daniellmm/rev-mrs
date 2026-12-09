import type { FeedEntry } from "@/lib/youtube/feed";

/**
 * A saved copy of the channel's two YouTube feeds, shown when YouTube can't be reached (its feeds
 * go down now and then), so the Media page never goes empty. Live data always wins over this.
 * Saved 2026-12-09; refresh it now and then so an outage shows recent videos.
 */
export const youtubeSnapshot: { messages: FeedEntry[]; shorts: FeedEntry[] } = {
  messages: [
    {"id":"mKO4UDsEkzI","title":"WHAT DO YOU WANT IN YOUR MARRIAGE? || REV. STELLA AJETOMOBI","publishedAt":"2026-11-20T17:00:05+00:00","views":457},
    {"id":"vT_wwz7_2Tg","title":"ORDINATION OF GOD'S BLESSINGS || REV. STELLA AJETOMOBI","publishedAt":"2026-09-10T17:00:19+00:00","views":188},
    {"id":"KQDESH4njoc","title":"PROPHESY OVER YOUR FAMILY || REV. STELLA AJETOMOBI","publishedAt":"2026-09-10T16:00:13+00:00","views":132},
    {"id":"BmruScjTb04","title":"Powerful Prophetic Declaration & Confession for your Home - Rev Stella Ajetomobi","publishedAt":"2026-08-13T20:37:57+00:00","views":111},
    {"id":"Y1ayAWz8kQU","title":"TAKE YOUR PORTION || REV. STELLA AJETOMOBI","publishedAt":"2026-05-03T13:00:57+00:00","views":250},
  ],
  shorts: [
    {"id":"1P86G66RHC0","title":"Have You seen Couple That Are Not Coupled?","publishedAt":"2026-11-23T12:00:03+00:00","views":532},
    {"id":"SQNKZ6bOkwQ","title":"60th Birthday Celebration of Rev. Stellamaris Ajetomobi","publishedAt":"2026-11-12T20:59:03+00:00","views":563},
    {"id":"7kO6MhBZV4M","title":"PRAY IN SPIRIT WITH REV. STELAMARIS AJETOMOBI","publishedAt":"2026-08-07T16:38:27+00:00","views":72},
    {"id":"F1c4qhVWQ3g","title":"Sexual Purity Is Not Just A Moral Issue...","publishedAt":"2026-06-23T13:00:29+00:00","views":96},
    {"id":"Tb_qKdBd3-E","title":"Until the Great commission is fulfilled, we cannot say the the nation are His \n\nRev. Stellamaris Aje","publishedAt":"2026-06-18T21:29:31+00:00","views":52},
    {"id":"YhCjNv3SGYs","title":"14 June 2026","publishedAt":"2026-06-14T12:30:56+00:00","views":1266},
    {"id":"Lkvc7dJa2dI","title":"13 June 2026","publishedAt":"2026-06-13T18:36:32+00:00","views":2090},
    {"id":"cmEBRd6jIWo","title":"You Don't Need A Friend-Zone","publishedAt":"2026-06-01T15:00:05+00:00","views":1801},
    {"id":"JP_ECh6JgCA","title":"You are responsible for your Measure Of Grace? || Rev.  Stella Ajetomobi","publishedAt":"2026-05-29T14:15:08+00:00","views":279},
    {"id":"_DbS-7kO8fI","title":"Why Are You Talking About Sex?","publishedAt":"2026-04-21T16:01:04+00:00","views":74},
    {"id":"fEHIHZZWBdY","title":"Who Should I Obey?","publishedAt":"2026-04-20T15:01:12+00:00","views":1527},
    {"id":"KC5lNj7WZs4","title":"Have You Lost your Sandal?","publishedAt":"2026-04-09T11:30:15+00:00","views":538},
    {"id":"VdzcmlR3HZQ","title":"Do You Have Oneness As A Culture?","publishedAt":"2026-03-19T16:00:56+00:00","views":457},
    {"id":"0xdsZ3H3l1g","title":"The Labour Of Evangelists Will Be Wasted if...","publishedAt":"2026-03-13T16:00:04+00:00","views":97},
    {"id":"PkeHLmVG1nY","title":"God Has A Replacement for You If You Fail","publishedAt":"2026-03-04T15:00:48+00:00","views":1027},
  ],
};
