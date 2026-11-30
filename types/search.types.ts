export interface SearchResult {
  id: string;
  type: 'task' | 'projectTask' | 'issue' | 'project' | 'ticket' | 'employee';
  title: string;
  subtitle?: string;
  status?: string;
  url: string;
  badge?: string;
}

export interface PaginatedSearchResponse {
  data: SearchResult[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}