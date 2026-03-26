import { ApiResponse } from "@app/types/common";
import axiosInstance from "@app/utils/axiosInstance";

// 양식 마스터 DTO
export interface AppFormDto {
  id?: number | string;
  formId?: number;
  formGroupCode?: string;
  formName?: string;
  formTitleHeader?: string;
  formDefaultTitle?: string;
  formContent?: string;
  isUse?: string;
  isHide?: string;
  isEditor?: string;
  isNotice?: string;
  retentionYears?: string;
  remark?: string;
  receiveDeptCode?: string;
  isPublic?: string;
  docCategoryCode?: string;
  formCategoryCode?: string;
  securityLevel?: string;
  isArchive?: boolean | string;
  allowSingleSign?: boolean | string;
  autoAssignReceiver?: boolean | string;
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;

  // UI용 필드
  // UI용 필드
  rowStatus?: "C" | "U" | "D";
  receiverList?: AppFormReceiverDto[];
}

export interface AppFormReceiverDto {
  formId?: number;
  receiverId: string;
  receiverType?: "U" | "D";
  receiverName?: string;
  receiverDeptCode?: string;
  receiverDeptName?: string;
  receiverPosition?: string;
  receiverPositionName?: string;
  sortOrder?: number;
}

// 목록 조회
export const selectAppFormList = async (params: AppFormDto) => {
  const { data } = await axiosInstance.get<ApiResponse<AppFormDto[]>>("/appr/forms", {
    params,
  });
  return data.data;
};

// 상세 조회
export const selectAppFormDetail = async (formId: number) => {
  const { data } = await axiosInstance.get<ApiResponse<AppFormDto>>(`/appr/forms/${formId}`);
  return data.data;
};

// 양식 저장 (등록/수정)
export const saveAppForm = async (form: AppFormDto) => {
  const { data } = await axiosInstance.post<ApiResponse<number>>("/appr/forms", form);
  return data.data;
};

// 양식 복사
export const copyAppForm = async (formId: number) => {
  const { data } = await axiosInstance.post<ApiResponse<number>>(`/appr/forms/${formId}/copy`);
  return data.data;
};

// 양식 삭제
export const deleteAppForm = async (formId: number) => {
  await axiosInstance.delete<ApiResponse<void>>(`/appr/forms/${formId}`);
};

// 수신자 목록 조회
export const selectAppFormReceiverList = async (formId: number) => {
  const { data } = await axiosInstance.get<ApiResponse<AppFormReceiverDto[]>>(`/appr/forms/${formId}/receivers`);
  return data.data;
};
