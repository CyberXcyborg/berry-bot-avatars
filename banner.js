// Banner layout shared by the live page and the SVG export: a dark card, the title on the left,
// three staggered rows of fruits on the right that run off the edge.
export const W = 1200, H = 400, SIZE = 104, STEP = 128;
export const ROWS = [
  { y: 30, x: 600, ids: ["berry", "blueberry", "raspberry", "cherry", "orange", "grapes"] },
  { y: 148, x: 664, ids: ["blackberry", "apple", "lemon", "cranberry", "peach", "watermelon"] },
  { y: 266, x: 600, ids: ["pear", "plum", "banana", "pineapple", "avocado", "kiwi"] },
];
export const TITLE = "Berry Bot Avatars";
export const SUBTITLE = ["A juicy set of animated", "fruit and berry avatars"];
export function places(fruits) {
  const byId = Object.fromEntries(fruits.map((f) => [f.id, f]));
  return ROWS.flatMap((r) => r.ids.map((id, i) => ({ fruit: byId[id], x: r.x + i * STEP, y: r.y })));
}
