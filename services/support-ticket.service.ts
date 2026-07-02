import { api } from "@/lib/axios";
import {
  SupportTicket,
  CreateTicketDto,
  AssignTicketDto,
  AcceptTicketDto,
  CompleteTicketDto,
  PaginatedTicketsResponse,
  TicketStats,
} from "@/types/support-ticket.types";

export const supportTicketApi = {
  create: async (data: CreateTicketDto): Promise<SupportTicket> => {
    const response = await api.post("/support-tickets", data);
    return response.data;
  },

  getAll: async (params?: any): Promise<PaginatedTicketsResponse> => {
    const response = await api.get("/support-tickets", { params });
    return response.data;
  },

  getById: async (id: string): Promise<SupportTicket> => {
    const response = await api.get(`/support-tickets/${id}`);
    return response.data;
  },

  getMy: async (): Promise<SupportTicket[]> => {
    const response = await api.get("/support-tickets/my");
    return response.data;
  },

  getStats: async (): Promise<TicketStats> => {
    const response = await api.get("/support-tickets/stats");
    return response.data;
  },

  assign: async (id: string, data: AssignTicketDto): Promise<SupportTicket> => {
    const response = await api.patch(`/support-tickets/${id}/assign`, data);
    return response.data;
  },

  accept: async (id: string, data?: AcceptTicketDto): Promise<SupportTicket> => {
    const response = await api.patch(`/support-tickets/${id}/accept`, data || {});
    return response.data;
  },

  start: async (id: string): Promise<SupportTicket> => {
    const response = await api.patch(`/support-tickets/${id}/start`);
    return response.data;
  },

  complete: async (id: string, data: CompleteTicketDto): Promise<any> => {
    const response = await api.patch(`/support-tickets/${id}/complete`, data);
    return response.data;
  },

  updateStatus: async (id: string, status: string): Promise<SupportTicket> => {
    const response = await api.patch(`/support-tickets/${id}/status`, { status });
    return response.data;
},

  cancel: async (id: string, reason?: string): Promise<SupportTicket> => {
    const response = await api.patch(`/support-tickets/${id}/cancel`, { reason });
    return response.data;
  },
};