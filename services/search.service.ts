import { api } from "@/lib/axios";
import type { PaginatedSearchResponse } from "@/types/search.types";

// The API samples results across categories before paginating. Read the sample before
// splitting it so each screen gets an accurate total, including on the last page.
async function searchSample(q: string, signal?: AbortSignal) {
  const fetchPage = async (page: number) =>
    (
      await api.get<PaginatedSearchResponse>("/search", {
        params: { q, page, limit: 50 },
        signal,
      })
    ).data;
  const first = await fetchPage(1);
  const rows = [...first.data];
  for (let page = 2; page <= first.meta.totalPages; page++) {
    rows.push(...(await fetchPage(page)).data);
  }
  return rows;
}

export const searchApi = {
  async global(
    q: string,
    page = 1,
    limit = 15,
    signal?: AbortSignal,
  ): Promise<PaginatedSearchResponse> {
    const rows = (await searchSample(q, signal)).filter(
      (hit) => hit.type !== "projectTask",
    );
    return {
      data: rows.slice((page - 1) * limit, page * limit),
      meta: {
        page,
        limit,
        total: rows.length,
        totalPages: Math.ceil(rows.length / limit),
      },
    };
  },
  async projectTasks(q: string, signal: AbortSignal) {
    return (await searchSample(q, signal)).filter(
      (hit) => hit.type === "projectTask",
    );
  },
};
