import React, { useCallback, useMemo } from "react";
import { FormAgGrid, FormInput } from "@/components/ui/form";
import { useFormMngStore } from "@app/store/appr/formMngStore";
import { AppFormDto } from "@app/apis/appr/FormManagement";
import Button from "@components/ui/form/Button";
import type {
  ColDef,
  GridReadyEvent,
  RowSelectedEvent,
} from "ag-grid-community";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { Form } from "antd";

const FormListGrid: React.FC = () => {
  const { t } = useTranslation();
  const [searchForm] = Form.useForm();
  const {
    formList,
    setGridApi,
    fetchFormList, // Added fetchFormList here
    fetchFormDetail,

    loading,
    categoryOptions,
    groupOptions,
    docCatOptions,
    retentionOptions,
    securityOptions,
  } = useFormMngStore();

  const handleGridReady = useCallback(
    (params: GridReadyEvent) => {
      setGridApi(params.api);
      params.api.sizeColumnsToFit();
    },
    [setGridApi]
  );

  const handleRowSelected = useCallback(
    (event: RowSelectedEvent<AppFormDto>) => {
      if (event.node.isSelected() && event.data && event.data.formId) {
        fetchFormDetail(event.data.formId);
      }
    },
    [fetchFormDetail]
  );

  const handleSearch = (values: any) => {
    fetchFormList(values);
  };

  const columnDefs = useMemo<ColDef<AppFormDto>[]>(
    () => [
      {
        field: "formId",
        headerName: t("번호"),
        width: 60,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "formName",
        headerName: t("양식명"),
        flex: 1,
        minWidth: 150,
      },
      {
        field: "formCategoryCode",
        headerName: t("양식종류"),
        width: 100,
        cellStyle: { textAlign: "center" },
        valueFormatter: (params) =>
          params.value
            ? categoryOptions.find((o) => o.value === params.value)?.label ||
            params.value
            : "",
      },
      {
        field: "formGroupCode",
        headerName: t("구분"),
        width: 100,
        cellStyle: { textAlign: "center" },
        valueFormatter: (params) =>
          params.value
            ? groupOptions.find((o) => o.value === params.value)?.label ||
            params.value
            : "",
      },
      {
        field: "docCategoryCode",
        headerName: t("분류"),
        width: 120,
        valueFormatter: (params) =>
          params.value
            ? docCatOptions.find((o) => o.value === params.value)?.label ||
            params.value
            : "",
      },
      {
        field: "securityLevel",
        headerName: t("보안등급"),
        width: 90,
        cellStyle: { textAlign: "center" },
        valueFormatter: (params) =>
          params.value
            ? securityOptions.find((o) => o.value === params.value)?.label ||
            params.value
            : "",
      },
      {
        field: "retentionYears",
        headerName: t("보존년한"),
        width: 90,
        cellStyle: { textAlign: "center" },
        valueFormatter: (params) =>
          params.value
            ? retentionOptions.find((o) => o.value === params.value)?.label ||
            params.value
            : "",
      },
      {
        field: "isUse",
        headerName: t("사용"),
        width: 60,
        cellStyle: { textAlign: "center" },
      },
      {
        field: "isArchive",
        headerName: t("공전소"),
        width: 80,
        cellStyle: { textAlign: "center" },
        cellRenderer: (params: any) => (params.value ? "Y" : "N"),
        valueFormatter: undefined,
      },
      {
        field: "allowSingleSign",
        headerName: t("단독결재"),
        width: 90,
        cellStyle: { textAlign: "center" },
        cellRenderer: (params: any) => (params.value ? "Y" : "N"),
        valueFormatter: undefined,
      },
      {
        field: "createdAt",
        headerName: t("등록일"),
        width: 120,
        cellStyle: { textAlign: "center" },
        valueFormatter: (params) =>
          params.value ? params.value.substring(0, 10) : "",
      },
    ],
    [
      t,
      categoryOptions,
      groupOptions,
      docCatOptions,
      retentionOptions,
      securityOptions,
    ]
  );


  return (
    <>
      <StyledGridSearch>
        <Form
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
          className="main-grid__search"
          style={{ width: "100%" }}
        >
          <FormInput
            name="formName"
            label={t("양식명")}
            placeholder={t("양식명을 입력하세요")}
            style={{ width: "200px" }}
          />
          <Button htmlType="submit" type="primary">{t("검색")}</Button>
        </Form>
      </StyledGridSearch>
      <FormAgGrid
        height="100%"
        rowData={formList}
        idField="id"
        columnDefs={columnDefs as any}
        gridOptions={{
          onGridReady: handleGridReady,
          onRowSelected: handleRowSelected,
          rowSelection: "single",
        }}
      />
    </>
  );
};

const StyledGridSearch = styled.div`
  margin-bottom: 10px;
  .main-grid__search {
    display: flex;
    align-items: center;
    gap: 5px;
    label {
      font-size: 13px;
    }
    & .ant-btn {
      height: 28px;
      box-shadow: none;
    }
  }
`;

export default FormListGrid;
