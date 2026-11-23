import api from "./api";
import { cleanComingSoon } from "../utils/comingSoon";

// The public app settings (backend GET /api/config). Only the "coming soon" list is read here.
const configService = {
  async getComingSoon() {
    const { data } = await api.get("/config");
    return cleanComingSoon(data?.data?.comingSoon);
  },
};

export default configService;
