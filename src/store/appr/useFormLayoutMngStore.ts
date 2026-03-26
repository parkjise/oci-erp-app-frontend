import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { AppMcfCodeDto, AppMcfCodeTreeDto } from "@app/types/mcfCode";
import { mcfCodeApi } from "@app/apis/mcfCode.api";

interface FormLayoutMngState {
  treeData: AppMcfCodeTreeDto[];
  selectedNode: AppMcfCodeDto | null;
  isLoading: boolean;
  
  fetchTreeData: () => Promise<void>;
  setSelectedNode: (node: AppMcfCodeDto | null) => void;
  saveNode: (dto: AppMcfCodeDto) => Promise<void>;
  deleteNode: (mcfCode: string) => Promise<void>;
}

export const useFormLayoutMngStore = create<FormLayoutMngState>()(
  devtools((set, get) => ({
    treeData: [],
    selectedNode: null,
    isLoading: false,

    fetchTreeData: async () => {
      set({ isLoading: true });
      try {
        const response = await mcfCodeApi.getTree();
        if (response.success) {
          set({ treeData: response.data, isLoading: false });
        }
      } catch (error) {
        set({ isLoading: false });
        console.error("Failed to fetch tree", error);
      }
    },

    setSelectedNode: (node) => set({ selectedNode: node }),

    saveNode: async (dto) => {
      set({ isLoading: true });
      try {
        const response = await mcfCodeApi.save(dto);
        if (response.success) {
          await get().fetchTreeData();
          set({ selectedNode: response.data, isLoading: false });
        }
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },

    deleteNode: async (mcfCode) => {
      set({ isLoading: true });
      try {
        const response = await mcfCodeApi.delete(mcfCode);
        if (response.success) {
          await get().fetchTreeData();
          set({ selectedNode: null, isLoading: false });
        }
      } catch (error) {
        set({ isLoading: false });
        throw error;
      }
    },
  }), { name: "formLayoutMngStore" })
);
