import { api } from "@/lib/axios";
import { SummaryParams, SummaryResponse } from "@/types/summary.types";

export const summaryApi = {
  getSummary: async (params: SummaryParams = {}): Promise<SummaryResponse> => {
    const response = await api.get("/summary", { params });
    return response.data;
  },
};