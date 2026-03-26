import axiosInstance from "@app/utils/axiosInstance";
import { AppMcfCodeDto, AppMcfCodeTreeDto } from "@app/types/mcfCode";
import { BaseResponse } from "@app/apis/approval.api";

export const mcfCodeApi = {
  getTree: async () => {
    const { data } = await axiosInstance.get<BaseResponse<AppMcfCodeTreeDto[]>>(
      "/appr/mcf-codes/tree"
    );
    return data;
  },

  getDetail: async (mcfCode: string) => {
    const { data } = await axiosInstance.get<BaseResponse<AppMcfCodeDto>>(
      `/appr/mcf-codes/${mcfCode}`
    );
    return data;
  },

  save: async (dto: AppMcfCodeDto) => {
    const { data } = await axiosInstance.post<BaseResponse<AppMcfCodeDto>>(
      "/appr/mcf-codes",
      dto
    );
    return data;
  },

  delete: async (mcfCode: string) => {
    const { data } = await axiosInstance.delete<BaseResponse<void>>(
      `/appr/mcf-codes/${mcfCode}`
    );
    return data;
  },
  
  cloneMobile: async (mcfCode: string) => {
    const { data } = await axiosInstance.post<BaseResponse<void>>(
      `/appr/mcf-codes/${mcfCode}/clone-mobile`
    );
    return data;
  }
};
