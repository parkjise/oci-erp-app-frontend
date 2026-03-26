import { create } from "zustand";
import { message } from "antd";
import type { GridApi } from "ag-grid-community";
import {
  AppFormDto,
  selectAppFormList,
  selectAppFormDetail,
  saveAppForm,
  deleteAppForm,
  copyAppForm,
} from "@app/apis/appr/FormManagement";
import { getCodeDetailApi } from "@apis/com/code";
import { selectDeptInqirePopupList } from "@apis/com/popup/popupApi";
import i18n from "@/i18n";

const { t } = i18n;

interface FormMngState {
  // 상태
  formList: AppFormDto[];
  selectedForm: AppFormDto | null;
  loading: boolean;

  // 공통코드 옵션
  categoryOptions: any[];
  groupOptions: any[];
  docCatOptions: any[];
  retentionOptions: any[];
  securityOptions: any[];
  deptOptions: any[];

  // Grid API
  gridApi: GridApi | null;

  // 액션
  setGridApi: (api: GridApi | null) => void;
  setSelectedForm: (form: AppFormDto | null) => void;

  // 비즈니스 로직
  fetchFormList: (params?: any) => Promise<void>;
  fetchFormDetail: (formId: number) => Promise<void>;
  fetchCommonCodes: () => Promise<void>;
  fetchDepartments: () => Promise<void>;

  saveForm: () => Promise<void>;
  deleteForm: () => Promise<void>;
  copyForm: () => Promise<void>;
  resetForm: () => void;
}

export const useFormMngStore = create<FormMngState>((set, get) => ({
  formList: [],
  selectedForm: null,
  loading: false,

  categoryOptions: [],
  groupOptions: [],
  docCatOptions: [],
  retentionOptions: [],
  securityOptions: [],
  deptOptions: [],

  gridApi: null,

  setGridApi: (api) => set({ gridApi: api }),
  setSelectedForm: (form) => set({ selectedForm: form }),

  fetchFormList: async (params = {}) => {
    set({ loading: true });
    try {
      const data = await selectAppFormList(params);
      const mapped = (data || []).map((item) => ({
        ...item,
        id: item.formId,
        autoAssignReceiver: item.autoAssignReceiver === "Y",
        isArchive: item.isArchive === "Y",
        allowSingleSign: item.allowSingleSign === "Y",
      }));
      set({ formList: mapped });
    } catch (error) {
      console.error(error);
      message.error("양식 목록 조회 실패");
    } finally {
      set({ loading: false });
    }
  },

  fetchFormDetail: async (formId: number) => {
    try {
      const data = await selectAppFormDetail(formId);
      set({
        selectedForm: {
          ...data,
          id: data.formId,
          autoAssignReceiver: data.autoAssignReceiver === "Y",
          isArchive: data.isArchive === "Y",
          allowSingleSign: data.allowSingleSign === "Y",
          rowStatus: "U",
        },
      });
    } catch (error) {
      console.error(error);
      message.error("양식 상세 조회 실패");
    }
  },

  fetchCommonCodes: async () => {
    try {
      // AS-IS CD_MAIN 매핑에 따른 공통코드 호출
      const [catRes, grpRes, docRes, retRes, secRes] = await Promise.all([
        getCodeDetailApi({ module: "EA", type: "EDI001" }), // 양식종류 (그룹 -> 종류로 스왑)
        getCodeDetailApi({ module: "EA", type: "EDI016" }), // 양식구분 (분류 -> 구분으로 스왑)
        getCodeDetailApi({ module: "EA", type: "EDI015" }), // 분류코드
        getCodeDetailApi({ module: "EA", type: "EDI003" }), // 보존년한
        getCodeDetailApi({ module: "EA", type: "EDI017" }), // 보안등급
      ]);

      const formatOptions = (res: any) =>
        (Array.isArray(res.data) ? res.data : [])
          .filter((item: any) => item.code !== "##")
          .map((item: any) => ({
            label: t(item.name1),
            value: item.code,
          }));

      set({
        categoryOptions: formatOptions(catRes),
        groupOptions: formatOptions(grpRes),
        docCatOptions: (Array.isArray(docRes.data) ? docRes.data : [])
          .filter((item: any) => item.code !== "##")
          .map((item: any) => ({
            label: `${item.code} ${t(item.name1)}`,
            value: item.code,
          })),
        retentionOptions: formatOptions(retRes),
        securityOptions: formatOptions(secRes),
      });

      // 초기 로드 시 선택된 데이터가 없다면 기본값 세팅 (제거: 조회 모드로 시작)
      // if (!get().selectedForm) {
      //   get().resetForm();
      // }

      // 부서 목록 추가 조회
      await get().fetchDepartments();
    } catch (error) {
      console.error("공통코드 로드 실패:", error);
    }
  },

  fetchDepartments: async () => {
    try {
      const response = await selectDeptInqirePopupList({ asOfficeId: "OSE" });
      if (response.success && response.data) {
        const options = (response.data || []).map((dept) => ({
          label: dept.deptNme,
          value: dept.deptCde,
        }));
        set({ deptOptions: options });
      }
    } catch (error) {
      console.error("부서 목록 조회 실패:", error);
    }
  },

  saveForm: async () => {
    const { selectedForm, fetchFormList } = get();
    if (!selectedForm) return;

    try {
      const payload = {
        ...selectedForm,
        autoAssignReceiver:
          selectedForm.autoAssignReceiver === true ||
          selectedForm.autoAssignReceiver === "Y"
            ? "Y"
            : "N",
        isArchive:
          selectedForm.isArchive === true || selectedForm.isArchive === "Y"
            ? "Y"
            : "N",
        allowSingleSign:
          selectedForm.allowSingleSign === true ||
          selectedForm.allowSingleSign === "Y"
            ? "Y"
            : "N",
      };
      await saveAppForm(payload);
      message.success("저장되었습니다.");
      await fetchFormList();
    } catch (error) {
      console.error(error);
      message.error("저장 실패");
    }
  },

  deleteForm: async () => {
    const { selectedForm, fetchFormList } = get();
    if (!selectedForm || !selectedForm.formId) return;

    try {
      await deleteAppForm(selectedForm.formId);
      message.success("삭제되었습니다.");
      set({ selectedForm: null });
      await fetchFormList();
    } catch (error) {
      console.error(error);
      message.error("삭제 실패");
    }
  },

  copyForm: async () => {
    const { selectedForm, fetchFormList } = get();
    if (!selectedForm || !selectedForm.formId) return;

    try {
      await copyAppForm(selectedForm.formId);
      message.success("양식이 복사되었습니다.");
      await fetchFormList();
    } catch (error) {
      console.error(error);
      message.error("복사 실패");
    }
  },

  resetForm: () => {
    set({
      selectedForm: {
        formName: "",
        formCategoryCode: "",
        formGroupCode: "",
        docCategoryCode: "400",
        retentionYears: "",
        securityLevel: "",
        isUse: "Y",
        isArchive: false,
        allowSingleSign: false,
        autoAssignReceiver: false,
        isPublic: "Y",
        remark: "",
        rowStatus: "C",
      },
    });
  },
}));
