export interface AppDocumentDto {
  docId: number;
  formId?: number;
  formName?: string;
  allowSingleSign?: string;
  receiveDeptCode?: string;
  receiveDeptName?: string;
  docNo?: string;
  docTitle: string;
  docContent?: string;
  /** 모바일용 본문 내용 */
  mDocContent?: string;
  /** 양식 HTML 템플릿 (화면에서 docNo·docContent와 조립해 표시) */
  formTemplate?: string;
  writerGuid?: string;
  writerName?: string;
  writerDeptName?: string;
  statusCode?: string; // 0: 작성중, 2: 결재중, 3: 완료, 4: 반려
  isUrgent?: string;
  submittedAt?: string;
  completedAt?: string;
  paymentPlanDate?: string;
  fileKey?: number;
  fileCount?: number;
  securityLevel?: string;
  retentionYears?: string;
  rowStatus?: string;

  // Detail
  approverList?: AppApproverDto[];
  receiverList?: AppReceiverDto[];
  refereeList?: AppReceiverDto[];
  relatedDocList?: AppDocAttachDto[];
}

export interface AppDocAttachDto {
  docId: number;
  refDocId: number;
  refDocTitle?: string;
  refDocNo?: string;
  remark?: string;
}

export interface AppApproverDto {
  approverId?: string;
  approverGuid?: string;
  docId?: number;
  approverName?: string;
  approverDeptName?: string;
  approverDeptCode?: string;
  approverPosition?: string;
  approvalTypeCode?: string; // 'APP': 결재, 'AGR': 합의
  approvalGbCode?: string; // '01': 결재, '02': 전결, etc
  approvalResultCode?: string; // 'APPROVE', 'REJECT'
  approverOrder?: number;
  isRead?: string;
  approvedAt?: string;
  updatedAt?: string;
  comment?: string;
}

export interface AppReceiverDto {
  receiverId?: string;
  receiverName?: string;
  receiverDeptCode?: string;
  receiverDeptName?: string;
  receiverPosition?: string;
  targetType?: string; // 'USER', 'DEPT'
  approvalTypeCode?: string;
  approvalGbCode?: string;
  isProcessed?: string;
  processedAt?: string;
}

export interface ApprovalSearchParams {
  docTitle?: string;
  year?: string;
  statusCode?: string;
}

export interface AppApprovalLineDto {
  lineId?: number;
  lineName?: string;
  ownerGuid?: string;
  rowStatus?: string; // C, U, D
  approvers?: AppApprovalLineUserDto[];
}

export interface AppApprovalLineUserDto {
  lineId?: number;
  approverGuid?: string;
  approverName?: string;
  approverDeptName?: string;
  approverDeptCode?: string;
  approverPosition?: string;
  approvalTypeCode?: string; // APP, AGR, REF
  approverOrder?: number;
  targetType?: string; // USER, DEPT
}
