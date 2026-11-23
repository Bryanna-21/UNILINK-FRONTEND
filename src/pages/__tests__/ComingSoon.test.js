import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import ComingSoon from "../ComingSoon";
import configService from "../../services/configService";

jest.mock("../../services/configService", () => ({ __esModule: true, default: { getComingSoon: jest.fn() } }));
global.IS_REACT_ACT_ENVIRONMENT = true;

let container;
let root;
beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  configService.getComingSoon.mockReset();
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
const mount = async () => { await act(async () => { root.render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><ComingSoon /></MemoryRouter>); }); await act(async () => { await Promise.resolve(); }); };

test("shows each item from the server with its description and any note", async () => {
  configService.getComingSoon.mockResolvedValue([
    { key: "calls", title: "Calls", description: "Voice calls.", icon: "call", eta: "Next term" },
    { key: "x", title: "Another", description: "", icon: "", eta: null },
  ]);
  await mount();
  const cards = [...container.querySelectorAll(".coming-card")];
  expect(cards).toHaveLength(2);
  expect(cards[0].textContent).toContain("Calls");
  expect(cards[0].textContent).toContain("Voice calls.");
  expect(cards[0].querySelector(".coming-eta").textContent).toBe("Next term");
  expect(cards[1].querySelector(".coming-eta")).toBeNull();
});

test("an empty list says there is nothing to announce", async () => {
  configService.getComingSoon.mockResolvedValue([]);
  await mount();
  expect(container.textContent).toContain("Nothing to announce right now.");
});

test("a failure says so plainly instead of staying blank", async () => {
  configService.getComingSoon.mockRejectedValue(new Error("offline"));
  await mount();
  expect(container.querySelector('[role="alert"]').textContent).toContain("Could not load the list");
});

test("markup in an item is shown as text, never run", async () => {
  configService.getComingSoon.mockResolvedValue([{ key: "k", title: "<img src=x onerror=alert(1)>", description: "<b>bold</b>", icon: "", eta: null }]);
  await mount();
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("b")).toBeNull();
  expect(container.textContent).toContain("<img src=x onerror=alert(1)>");
});
