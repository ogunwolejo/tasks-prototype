import { api } from "@/lib/axios";
import { SummaryParams, SummaryResponse } from "@/types/summary.types";

export const summaryApi = {
  getSummary: async (
    params: SummaryParams = {},
    signal?: AbortSignal,
  ): Promise<SummaryResponse> => {
    const response = await api.get("/summary", {
      signal,
      params: Object.fromEntries(
        Object.entries(params)
          .filter(([, value]) => !Array.isArray(value) || value.length > 0)
          .map(([key, value]) => [
            key,
            Array.isArray(value) ? value.join(",") : value,
          ]),
      ),
    });
    return response.data;
  },
};
