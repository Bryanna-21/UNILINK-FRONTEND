import api from "./api";

// "Report a problem" (backend POST /api/feedback). The server decides who sent it and which university it is for.
export const FEEDBACK_MIN = 10;
export const FEEDBACK_MAX = 2000;

const feedbackService = {
  async send({ category, message, context }) {
    const { data } = await api.post("/feedback", { category, message, context });
    return { reference: String(data?.data?.reference || "") };
  },
};

export default feedbackService;
