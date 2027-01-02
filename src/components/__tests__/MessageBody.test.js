import { act } from "react";
import { createRoot } from "react-dom/client";
import MessageBody from "../MessageBody";

global.IS_REACT_ACT_ENVIRONMENT = true;

test("files can be downloaded and only web links become links", async () => {
  const box = document.createElement("div");
  await act(async () => {
    createRoot(box).render(<MessageBody message={{ text: "see https://example.com/a. and javascript:alert(1)", fileUrl: "https://x/image/upload/p.jpg", fileName: "p.jpg", fileType: "image/jpeg" }} />);
  });
  const hrefs = [...box.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  expect(hrefs).toEqual(["https://x/image/upload/fl_attachment/p.jpg", "https://example.com/a"]);
});
