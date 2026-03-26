import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { approvalApi } from '@app/apis/approval.api';
import { AppDocumentDto, ApprovalSearchParams } from '@app/types/approval';
import { getCodeListApi, CodeDto } from "@/apis/system/code/codeApi";
import { getCodeDetailApi } from "@apis/com/code/code";

type BoxType = "INBOX" | "DRAFT" | "COMPLETED" | "RECEIVED";

interface ApprovalState {
  // Data — Box Type별 목록
  inboxList: AppDocumentDto[];
  draftList: AppDocumentDto[];
  completedList: AppDocumentDto[];
  receivedList: AppDocumentDto[];

  isLoading: boolean;
  approvalTypeOptions: { label: string; value: string }[];
  positionOptions: { label: string; value: string }[];
  docStatusOptions: { label: string; value: string }[];

  // Actions
  fetchBoxList: (boxType: BoxType, params?: ApprovalSearchParams) => Promise<void>;
  fetchCommonCodes: () => Promise<void>;
  getDocDetail: (docId: number) => Promise<AppDocumentDto | null>;
  batchApprove: (docIds: number[], comment: string) => Promise<void>;
}

const useApprovalStore = create<ApprovalState>()(
  devtools((set) => ({
    inboxList: [],
    draftList: [],
    completedList: [],
    receivedList: [],

    isLoading: false,
    approvalTypeOptions: [],
    positionOptions: [],
    docStatusOptions: [],

    /**
     * 통합 문서함 조회 — boxType에 따라 해당 리스트를 갱신합니다.
     */
    fetchBoxList: async (boxType: BoxType, params = {}) => {
      set({ isLoading: true });
      try {
        const response = await approvalApi.getBoxList(boxType, params);
        if (response.success) {
          const data = response.data || [];
          switch (boxType) {
            case 'INBOX':     set({ inboxList: data });     break;
            case 'DRAFT':     set({ draftList: data });     break;
            case 'COMPLETED': set({ completedList: data }); break;
            case 'RECEIVED':  set({ receivedList: data });  break;
          }
        }
      } catch (error) {
        console.error(`Failed to fetch ${boxType} list:`, error);
        switch (boxType) {
          case 'INBOX':     set({ inboxList: [] });     break;
          case 'DRAFT':     set({ draftList: [] });     break;
          case 'COMPLETED': set({ completedList: [] }); break;
          case 'RECEIVED':  set({ receivedList: [] });  break;
        }
      } finally {
        set({ isLoading: false });
      }
    },

    /**
     * 결재 유형, 문서 상태, 직위 공통 코드를 로딩합니다.
     */
    fetchCommonCodes: async () => {
        try {
            // EDI007(결재 유형), EDI008(문서 상태)
            const response = await getCodeListApi({
                module: "EA",
                types: ["EDI007", "EDI008"],
            });
            if (response.data) {
                const typeOptions = response.data
                    .filter((item: CodeDto) => item.type === 'EDI007' && item.code !== "##")
                    .map((item: CodeDto) => ({
                        label: item.name1 || item.code,
                        value: item.code,
                    }));
                set({ approvalTypeOptions: typeOptions });

                const statusOptions = response.data
                    .filter((item: CodeDto) => item.type === 'EDI008' && item.code !== "##")
                    .map((item: CodeDto) => ({
                        label: item.name1 || item.code,
                        value: item.code,
                    }));
                set({ docStatusOptions: statusOptions });
            }

            // 직위 코드
            const posResponse = await getCodeDetailApi({
                module: "HR",
                type: "PSTNME",
                enabledFlag: "Y",
            });
            if (posResponse.success && posResponse.data) {
                 const codeList = Array.isArray(posResponse.data)
                  ? posResponse.data
                  : [posResponse.data];

                const options = codeList
                    .filter((item: CodeDto) => item.code !== "##")
                    .map((item: CodeDto) => ({
                        label: item.name1 || item.code,
                        value: item.code,
                    }));
                set({ positionOptions: options });
            }
        } catch (error) {
            console.error("Failed to fetch common codes:", error);
        }
    },

    /**
     * 문서 상세 조회 (순수 fetch — 스토어에 저장하지 않음).
     */
    getDocDetail: async (docId: number) => {
      try {
        const response = await approvalApi.getDocDetail(docId);
        return response.success ? response.data : null;
      } catch (error) {
         console.error('Failed to fetch doc detail:', error);
         return null;
      }
    },

    /**
     * 일괄 결재 처리.
     */
    batchApprove: async (docIds: number[], comment: string) => {
        set({ isLoading: true });
        try {
            await Promise.all(
                docIds.map(id => approvalApi.processSign(id, 'APPROVE', comment))
            );
        } catch (error) {
            console.error('Batch approval failed:', error);
        } finally {
            set({ isLoading: false });
        }
    },
  }))
);

export default useApprovalStore;
