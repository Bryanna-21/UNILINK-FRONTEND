import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import ReportProblem from "../ReportProblem";
import feedbackService from "../../services/feedbackService";

jest.mock("../../services/feedbackService", () => ({ __esModule: true, FEEDBACK_MIN: 10, FEEDBACK_MAX: 2000, default: { send: jest.fn() } }));
global.IS_REACT_ACT_ENVIRONMENT = true;

let container;
let root;
beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  feedbackService.send.mockReset();
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const mount = (url = "/settings/report-problem?from=settings") => act(async () => { root.render(<MemoryRouter initialEntries={[url]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><ReportProblem /></MemoryRouter>); });
const type = (value) => act(async () => {
  const el = container.querySelector("#report-message");
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
});
const submit = () => act(async () => { container.querySelector("form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
const sendButton = () => container.querySelector("button.report-send");

test("Send is disabled until there are at least 10 characters, and the count says so", async () => {
  await mount();
  expect(sendButton().disabled).toBe(true);
  await type("too short");
  expect(sendButton().disabled).toBe(true);
  expect(container.querySelector(".report-count").textContent).toContain("at least 10 characters");
  await type("The feed freezes on video.");
  expect(sendButton().disabled).toBe(false);
});

test("a too-short report is never sent, even if the form is submitted", async () => {
  await mount();
  await type("short");
  await submit();
  expect(feedbackService.send).not.toHaveBeenCalled();
});

test("it sends the kind, the trimmed text, and only the context the page adds", async () => {
  feedbackService.send.mockResolvedValue({ reference: "FB-7K3M9QXD" });
  await mount("/settings/report-problem?from=feed");
  await act(async () => { container.querySelectorAll("button.report-chip")[1].click(); });
  await type("  Please add dark mode for the feed.  ");
  await submit();
  expect(feedbackService.send).toHaveBeenCalledTimes(1);
  const arg = feedbackService.send.mock.calls[0][0];
  expect(arg.category).toBe("idea");
  expect(arg.message).toBe("Please add dark mode for the feed.");
  expect(Object.keys(arg.context).sort()).toEqual(["appVersion", "platform", "screen", "userAgent"]);
  expect(arg.context.platform).toBe("web");
  expect(arg.context.screen).toBe("feed");
});

test("a odd 'from' value is replaced by a safe one", async () => {
  feedbackService.send.mockResolvedValue({ reference: "FB-AAAAAAAA" });
  await mount("/settings/report-problem?from=%3Cscript%3Ealert(1)%3C/script%3E");
  await type("Something is broken here, please look.");
  await submit();
  expect(feedbackService.send.mock.calls[0][0].context.screen).toBe("settings");
});

test("after sending, the person sees a thank you and the reference code", async () => {
  feedbackService.send.mockResolvedValue({ reference: "FB-7K3M9QXD" });
  await mount();
  await type("The feed freezes on video.");
  await submit();
  expect(container.textContent).toContain("Thank you");
  expect(container.querySelector(".report-ref").textContent).toBe("FB-7K3M9QXD");
  expect(container.querySelector("form")).toBeNull();
});

test("a failure keeps what was typed and shows the server's own message", async () => {
  feedbackService.send.mockRejectedValue({ response: { data: { message: "You have sent several reports in the last hour. Please try again a little later." } } });
  await mount();
  await type("The feed freezes on video.");
  await submit();
  expect(container.querySelector('[role="alert"]').textContent).toContain("several reports");
  expect(container.querySelector("#report-message").value).toBe("The feed freezes on video.");
  expect(sendButton().disabled).toBe(false);
});

test("HTML in the text is sent as it was typed, never run", async () => {
  feedbackService.send.mockResolvedValue({ reference: "FB-AAAAAAAA" });
  await mount();
  await type("<img src=x onerror=alert(1)> broken page");
  await submit();
  expect(feedbackService.send.mock.calls[0][0].message).toBe("<img src=x onerror=alert(1)> broken page");
  expect(container.querySelector("img")).toBeNull();
});
