export interface AppMcfCodeDto {
  mcfCode: string;
  mcfParentCode?: string;
  mcfCodeId?: string;
  mcfCodeIdLength?: number;
  mcfCodeName?: string;
  mcfCodeSort?: number;
  mcfExec?: string;
  mcfUsecode?: string;
  level?: number;
  rowStatus?: "C" | "U" | "D";
}

export interface AppMcfCodeTreeDto {
  key: string;
  title: string;
  parentKey?: string;
  level: number;
  data: AppMcfCodeDto;
  children: AppMcfCodeTreeDto[];
}
