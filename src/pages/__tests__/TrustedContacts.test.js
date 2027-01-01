import { act } from "react";
import { createRoot } from "react-dom/client";
import TrustedContacts from "../TrustedContacts";
import api from "../../services/api";

jest.mock("../../services/api", () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), delete: jest.fn() } }));
global.IS_REACT_ACT_ENVIRONMENT = true;

const show = async (list) => {
  api.get.mockResolvedValue({ data: { data: list } });
  const box = document.createElement("div");
  await act(async () => { createRoot(box).render(<TrustedContacts />); });
  return box;
};

test("lists contacts from the server", async () => {
  const box = await show([{ _id: "1", name: "Mum", phone: "0712345678" }]);
  expect(api.get).toHaveBeenCalledWith("/profile/trusted-contacts");
  expect(box.textContent).toContain("Mum");
  expect(box.querySelector("form")).not.toBeNull();
});

test("no form once five contacts exist", async () => {
  const box = await show([1, 2, 3, 4, 5].map((n) => ({ _id: `${n}`, name: `C${n}`, phone: "0712345678" })));
  expect(box.querySelector("form")).toBeNull();
});
