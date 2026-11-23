import { cleanComingSoon } from "../comingSoon";

test("a good list passes through", () => {
  const item = { key: "calls", title: "Calls", description: "Voice calls.", icon: "call", eta: "Next term" };
  expect(cleanComingSoon([item])).toEqual([item]);
});

test("anything that is not a list is an empty list, and bad entries are skipped", () => {
  for (const raw of [null, undefined, "x", 5, {}, { title: "x" }]) expect(cleanComingSoon(raw)).toEqual([]);
  expect(cleanComingSoon([null, "x", 5, [], {}, { title: "   " }, { description: "no title" }])).toEqual([]);
});

test("text is trimmed and capped, and missing parts get safe values", () => {
  const [a] = cleanComingSoon([{ title: " " + "T".repeat(100), description: "D".repeat(500), eta: "E".repeat(99), icon: "I".repeat(99) }]);
  expect(a.title).toHaveLength(60);
  expect(a.description).toHaveLength(200);
  expect(a.eta).toHaveLength(30);
  expect(a.icon).toHaveLength(32);
  expect(cleanComingSoon([{ title: "Plain" }])[0]).toEqual({ key: "Plain", title: "Plain", description: "", icon: "", eta: null });
});

test("at most 12 items", () => {
  expect(cleanComingSoon(Array.from({ length: 40 }, (_, i) => ({ key: "k" + i, title: "T" + i }))).length).toBe(12);
});
