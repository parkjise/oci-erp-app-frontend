import { BaseResponse } from "./approval.api";
import axiosInstance from "@app/utils/axiosInstance";

export interface FileItem {
  uid: string;
  name: string;
  status: string;
  url?: string;
  thumbUrl?: string;
  size: number;
  type?: string;
  fileSeq?: number;
  dataSeq?: number; // eatKey
}

export const getFileList = async (
  eatKey: number,
): Promise<BaseResponse<FileItem[]>> => {
  const { data } = await axiosInstance.get<BaseResponse<FileItem[]>>(
    `/system/files/list/${eatKey}`,
  );
  return data;
};

export const downloadFileUrl = (eatKey: number, eatIdx: string) => {
  return `/system/files/download/${eatKey}/${eatIdx}`;
};

export const uploadFile = async (
  data: FormData,
): Promise<BaseResponse<any>> => {
  const { data: response } = await axiosInstance.post(
    "/system/files/upload",
    data,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return response;
};
