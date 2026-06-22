import { api } from "@/lib/axios";
import { PaginatedSearchResponse } from "@/types/search.types";

export const searchApi = {
  global: async (q: string, page = 1, limit = 15): Promise<PaginatedSearchResponse> => {
    const response = await api.get("/search", { params: { q, page, limit } });
    return response.data;
  },
};