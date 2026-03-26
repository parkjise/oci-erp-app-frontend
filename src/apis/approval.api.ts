import axiosInstance from "@app/utils/axiosInstance";
import {
  AppDocumentDto,
  ApprovalSearchParams,
  AppApprovalLineDto,
} from "@app/types/approval";

// Common Response Type
export interface BaseResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const approvalApi = {
  // Box List (문서함 조회 — INBOX/DRAFT/COMPLETED/RECEIVED 통합)
  getBoxList: async (boxType: "INBOX" | "DRAFT" | "COMPLETED" | "RECEIVED", params: ApprovalSearchParams) => {
    let url = "/appr/documents/inbox";
    if (boxType === "DRAFT") url = "/appr/documents/draft";
    else if (boxType === "COMPLETED") url = "/appr/documents/completed";
    else if (boxType === "RECEIVED") url = "/appr/documents/received";

    const { data } = await axiosInstance.get<BaseResponse<AppDocumentDto[]>>(
      url,
      { params },
    );
    return data;
  },

  // Attach Search List (첨부 문서 검색) - NEW
  getAttachboxList: async (params: ApprovalSearchParams & { startDate?: string; endDate?: string; docNo?: string; writerName?: string }) => {
    const { data } = await axiosInstance.get<BaseResponse<AppDocumentDto[]>>(
      "/appr/documents/attach-search",
      {
        params,
      },
    );
    return data;
  },

  // Document Detail
  getDocDetail: async (docId: number) => {
    const { data } = await axiosInstance.get<BaseResponse<AppDocumentDto>>(
      `/appr/documents/${docId}`,
    );
    return data;
  },

  // Process Approval/Rejection
  processSign: async (
    docId: number,
    actionCode: "APPROVE" | "REJECT" | "1" | "2",
    comment?: string,
  ) => {
    const { data } = await axiosInstance.post<BaseResponse<void>>(
      `/appr/documents/${docId}/sign`,
      {
        actionCode,
        comment,
      },
    );
    return data;
  },

  // Save Document
  saveDoc: async (docDto: AppDocumentDto) => {
    const { data } = await axiosInstance.post<BaseResponse<number>>(
      "/appr/documents",
      docDto,
    );
    return data;
  },

  // Submit Document (New)
  submitDocument: async (docId: number) => {
    const { data } = await axiosInstance.post<BaseResponse<void>>(
      `/appr/documents/${docId}/submit`,
    );
    return data;
  },

  // Cancel Draft (New)
  cancelDraft: async (docId: number) => {
    const { data } = await axiosInstance.post<BaseResponse<void>>(
      `/appr/documents/${docId}/cancel`,
    );
    return data;
  },

  // Delete Document (New)
  deleteDocument: async (docId: number) => {
    const { data } = await axiosInstance.delete<BaseResponse<void>>(
      `/appr/documents/${docId}`,
    );
    return data;
  },

  // 참조 확인
  confirmRef: async (docId: number) => {
    const { data } = await axiosInstance.post<BaseResponse<void>>(
      `/appr/documents/${docId}/confirm-ref`
    );
    return data;
  },
};

export const approvalLineApi = {
  // Get My Approval Lines
  getMyLines: async (lineName?: string) => {
    const { data } = await axiosInstance.get<
      BaseResponse<AppApprovalLineDto[]>
    >("/appr/approval-lines", {
      params: { lineName },
    });
    return data;
  },

  // Get Line Detail
  getLineDetail: async (lineId: number) => {
    const { data } = await axiosInstance.get<BaseResponse<AppApprovalLineDto>>(
      `/appr/approval-lines/${lineId}`,
    );
    return data;
  },

  // Save Line (Create, Update, Delete via rowStatus)
  saveLine: async (lineDto: AppApprovalLineDto) => {
    const { data } = await axiosInstance.post<BaseResponse<number>>(
      "/appr/approval-lines",
      lineDto,
    );
    return data;
  },

  // Rename Line
  renameLine: async (lineDto: AppApprovalLineDto) => {
    const { data } = await axiosInstance.put<BaseResponse<void>>(
      "/appr/approval-lines/name",
      lineDto,
    );
    return data;
  },
};
