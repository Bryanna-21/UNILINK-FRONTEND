import { postThumb } from "../postThumb";

test("video posts use a still frame and documents use page 1", () => {
  expect(postThumb([{ type: "video", url: "https://x/video/upload/a.mp4" }])).toBe("https://x/video/upload/so_0,w_400,c_limit,q_auto/a.jpg");
  expect(postThumb([{ type: "document", url: "https://x/raw/upload/d.pdf", pages: [{ page: 2, url: "https://x/upload/2.jpg" }, { page: 1, url: "https://x/upload/1.jpg" }] }])).toContain("1.jpg");
  expect(postThumb([])).toBeNull();
});
