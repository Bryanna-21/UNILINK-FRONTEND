import { parseNotificationEvent, parseCountEvent, parseMessageEvent, copyForNotification, copyForMessage, isInThread } from "../realtimeEvents";
import { subscribe, publish } from "../liveBus";

const good = {
  id: "64b0000000000000000000a1",
  type: "post_like",
  category: "activity",
  title: "Amina liked your post",
  message: "Nice one",
  link: "/post/64b0000000000000000000b2",
  createdAt: "2026-11-22T10:00:00.000Z",
  actorName: "Amina",
  actorAvatarUrl: "https://img.example/a.png",
};

test("a good notification event is accepted as it is", () => {
  expect(parseNotificationEvent(good)).toEqual(good);
});

test("anything that is not an object, or has no type or title, is refused", () => {
  for (const raw of [null, undefined, "x", 5, [], [good], {}, { type: "post_like" }, { title: "x" }, { type: "", title: "x" }, { type: "x", title: "   " }]) {
    expect(parseNotificationEvent(raw)).toBeNull();
  }
});

test("text is plain and capped, and markup stays harmless text", () => {
  const n = parseNotificationEvent({ ...good, title: "A\u0000B\nC " + "x".repeat(500), message: "<script>x</script>" });
  expect(n.title.startsWith("A B C x")).toBe(true);
  expect(n.title).toHaveLength(140);
  expect(n.message).toBe("<script>x</script>");
});

test("a link must be a page of the site: web addresses and protocol-relative links are dropped", () => {
  for (const link of ["https://evil.example/x", "//evil.example/x", "javascript:alert(1)"]) expect(parseNotificationEvent({ ...good, link }).link).toBe("");
  expect(parseNotificationEvent({ ...good, link: "/messages/abc123" }).link).toBe("/messages/abc123");
});

test("only https photos are kept; an odd id or category is cleared, not trusted", () => {
  expect(parseNotificationEvent({ ...good, actorAvatarUrl: "http://x/a.png" }).actorAvatarUrl).toBeNull();
  expect(parseNotificationEvent({ ...good, id: "../../x" }).id).toBeNull();
  expect(parseNotificationEvent({ ...good, id: { $ne: 1 } }).id).toBeNull();
  expect(parseNotificationEvent({ ...good, category: "admin" }).category).toBe("");
});

test("count events: numbers are cleaned, missing tabs are zero, a bad shape is refused", () => {
  expect(parseCountEvent({ unreadCount: 3, counts: { all: 3, followers: 1, activity: 2, mentions: 0, updates: 0 } })).toEqual({
    unreadCount: 3,
    counts: { all: 3, followers: 1, activity: 2, mentions: 0, updates: 0 },
  });
  expect(parseCountEvent({ counts: { all: 7, followers: -4, activity: "5", mentions: NaN, updates: 123456 } })).toEqual({
    unreadCount: 7,
    counts: { all: 7, followers: 0, activity: 0, mentions: 0, updates: 9999 },
  });
  for (const raw of [null, "x", 5, {}, { counts: "x" }, { counts: [] }]) expect(parseCountEvent(raw)).toBeNull();
});

test("message events need three real ids; the preview is plain and short", () => {
  const m = { conversationId: "c0000000000000000000001", messageId: "m0000000000000000000001", senderId: "s0000000000000000000001", preview: "hello\nthere", createdAt: "t" };
  expect(parseMessageEvent(m)).toEqual({ ...m, preview: "hello there" });
  for (const bad of [{ ...m, conversationId: "../x" }, { ...m, messageId: "" }, { ...m, senderId: { $ne: 1 } }, null, "x", {}]) expect(parseMessageEvent(bad)).toBeNull();
  expect(parseMessageEvent({ ...m, preview: "x".repeat(500) }).preview).toHaveLength(120);
});

test("toast wording: the person who did it is named once, and a message says only a short preview", () => {
  expect(copyForNotification(parseNotificationEvent({ ...good, title: "Liked your post" }))).toEqual({ title: "Amina: Liked your post", body: "Nice one" });
  expect(copyForNotification(parseNotificationEvent(good)).title).toBe("Amina liked your post");
  expect(copyForMessage({ preview: "" })).toEqual({ title: "New message", body: "You have a new message." });
});

test("a message toast is skipped only while that same conversation is open", () => {
  expect(isInThread("/messages/abc123", "abc123")).toBe(true);
  expect(isInThread("/messages/abc123/", "abc123")).toBe(true);
  expect(isInThread("/messages/other1", "abc123")).toBe(false);
  expect(isInThread("/feed", "abc123")).toBe(false);
  expect(isInThread(undefined, "abc123")).toBe(false);
});

test("the live channel tells every listener, can be left, and one broken listener does not stop the others", () => {
  const seen = [];
  const spy = jest.spyOn(console, "error").mockImplementation(() => {});
  const off1 = subscribe("x", () => { throw new Error("boom"); });
  const off2 = subscribe("x", (v) => seen.push(v));
  publish("x", 1);
  off1();
  off2();
  publish("x", 2);
  expect(seen).toEqual([1]);
  spy.mockRestore();
});
