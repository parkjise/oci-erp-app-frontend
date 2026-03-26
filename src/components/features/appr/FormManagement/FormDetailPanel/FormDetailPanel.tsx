import React, { useMemo, useState, useEffect } from "react";
import { Form } from "antd";
import {
  DataForm,
  type TableRow,
  FormInput,
  FormAgGrid,
  FormSelect,
  FormRadioGroup,
  FormTextArea,
  FormCheckbox,
  FormButton,
} from "@components/ui/form";
import { useFormMngStore } from "@app/store/appr/formMngStore";
import { useTranslation } from "react-i18next";
import { confirm } from "@/components/ui/feedback/Message";
import { DetailPanelContainer } from "./FormDetailPanel.styles";
import ReceiverLineModal from "../ReceiverLineModal/ReceiverLineModal";
import FormDesignerModal from "../FormDesignerModal/FormDesignerModal";
import styled from "styled-components";
import type { ColDef } from "ag-grid-community";
import { CodeOutlined } from "@ant-design/icons";

const FormDetailPanel: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [isReceiverModalOpen, setIsReceiverModalOpen] = useState(false);
  const [isDesignerModalOpen, setIsDesignerModalOpen] = useState(false);

  const {
    selectedForm,
    setSelectedForm,
    saveForm,
    deleteForm,
    copyForm,
    resetForm,
    categoryOptions,
    groupOptions,
    docCatOptions,
    retentionOptions,
    securityOptions,
    deptOptions,
  } = useFormMngStore();

  const prevIdRef = React.useRef<string | number | undefined>(undefined);

  useEffect(() => {
    // ID가 변경되었을 때만 모드 로직 수행 (값 수정 시 모드 리셋 방지)
    const newId = selectedForm?.id || "NEW_" + Date.now(); // 신규일 경우도 처리
    if (selectedForm && selectedForm.id !== prevIdRef.current) {
      prevIdRef.current = selectedForm.id;
      setMode(selectedForm.rowStatus === "C" ? "edit" : "view");
    } else if (!selectedForm) {
      // 선택 해제 시
      setMode("view");
      prevIdRef.current = undefined;
    }
  }, [selectedForm]);

  const handleValuesChange = (_: any, allValues: any) => {
    setSelectedForm({ ...selectedForm, ...allValues });
  };

  const handleSave = async () => {
    try {
      await form.validateFields();
      await saveForm();
      setMode("view");
    } catch (error) {
      // Validation error
    }
  };

  const handleDelete = () => {
    confirm({
      title: t("삭제 확인"),
      content: t("해당 양식을 삭제하시겠습니까?"),
      onOk: deleteForm,
    });
  };

  const receiverColumns = useMemo<ColDef[]>(
    () => [
      {
        headerName: t("순번"),
        field: "sortOrder",
        width: 60,
        cellStyle: { textAlign: "center" },
      },
      {
        headerName: t("성명"),
        field: "receiverName",
        width: 100,
        cellStyle: { textAlign: "center" },
      },
      {
        headerName: t("부서"),
        field: "receiverDeptName",
        flex: 1,
      },
      {
        headerName: t("직책"),
        field: "receiverPositionName",
        width: 100,
        cellStyle: { textAlign: "center" },
      },
    ],
    [t]
  );

  const tableRows: TableRow[] = useMemo(
    () => [
      // ... previous rows ...
      {
        fields: [
          {
            key: "formName",
            label: t("양식이름"),
            required: true,
            dataColspan: 7,
            render: () => (
              <FormInput
                name="formName"
                label=""
                mode={mode}
                rules={[{ required: true, message: t("필수 입력 항목입니다.") }]}
              />
            ),
          },
        ],
      },
      {
        fields: [
          {
            key: "formCategoryCode",
            label: t("양식종류"),
            render: () => (
              <FormSelect
                name="formCategoryCode"
                label=""
                options={categoryOptions}
                mode={mode}
                placeholder={t("양식종류")}
              />
            ),
          },
          {
            key: "formGroupCode",
            label: t("구분"),
            render: () => (
              <FormSelect
                name="formGroupCode"
                label=""
                options={groupOptions}
                mode={mode}
                placeholder={t("구분")}
              />
            ),
          },
          {
            key: "docCategoryCode",
            label: t("분류코드"),
            render: () => (
              <FormSelect
                name="docCategoryCode"
                label=""
                options={docCatOptions}
                mode={mode}
                placeholder={t("분류코드")}
              />
            ),
          },
          {
            key: "retentionYears",
            label: t("보존년한"),
            render: () => (
              <FormSelect
                name="retentionYears"
                label=""
                options={retentionOptions}
                mode={mode}
                placeholder={t("보존년한")}
              />
            ),
          },
        ],
      },
      {
        fields: [
          {
            key: "securityLevel",
            label: t("보안등급"),
            render: () => (
              <FormSelect
                name="securityLevel"
                label=""
                options={securityOptions}
                mode={mode}
                placeholder={t("보안등급")}
              />
            ),
          },
          {
            key: "receiveDeptCode",
            label: t("수신부서"),
            render: () => (
              <FormSelect
                name="receiveDeptCode"
                label=""
                options={deptOptions}
                mode={mode}
                placeholder={t("수신부서")}
              />
            ),
          },
          {
            key: "isUse",
            label: t("사용여부"),
            dataColspan: 3,
            render: () => (
              <FormRadioGroup
                name="isUse"
                label=""
                options={[
                  { label: t("미사용"), value: "N" },
                  { label: t("사용"), value: "Y" },
                ]}
                mode={mode}
              />
            ),
          },
        ],
      },
      {
        fields: [
          {
            key: "autoAssignReceiver",
            label: t("수신결재자"),
            dataColspan: 7,
            render: () => (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <FormCheckbox
                    name="autoAssignReceiver"
                    label=""
                    disabled={mode === "view"}
                  >
                    {t("수신결재자를 자동지정합니다.")}
                  </FormCheckbox>
                  <FormButton
                    size="small"
                    // type="primary"
                    // className="navy"
                    disabled={
                      mode === "view" || !selectedForm?.autoAssignReceiver
                    } // Enabled only when checked
                    onClick={() => setIsReceiverModalOpen(true)}
                  >
                    {t("수신 결재자 선택")}
                  </FormButton>
                </div>
                {selectedForm?.receiverList && selectedForm.receiverList.length > 0 && (
                  <div style={{ height: 200, width: "50%", marginTop: 5 }}>
                    <FormAgGrid
                      rowData={selectedForm.receiverList}
                      columnDefs={receiverColumns}
                      idField="receiverId"
                      gridOptions={{
                        headerHeight: 30,
                        rowHeight: 30,
                        pagination: false,
                        suppressContextMenu: true,
                        defaultColDef: {
                          sortable: false,
                          filter: false,
                        }
                      }}
                      enableFilter={false}
                    />
                  </div>
                )}
              </div>
            ),
          },
        ],
      },
      {
        fields: [
          {
            key: "isArchive",
            label: t("공전소"),
            dataColspan: 7,
            render: () => (
              <FormCheckbox
                name="isArchive"
                label=""
                disabled={mode === "view"}
              >
                {t("공전소 전송대상 양식입니다.")}
              </FormCheckbox>
            ),
          },
        ],
      },
      {
        fields: [
          {
            key: "allowSingleSign",
            label: t("단독결재"),
            dataColspan: 7,
            render: () => (
              <FormCheckbox
                name="allowSingleSign"
                label=""
                disabled={mode === "view"}
              >
                {t(
                  "체크해제시 단독결재(1인결재)가 불가능합니다. 결재자 2인 이상 필요합니다."
                )}
              </FormCheckbox>
            ),
          },
        ],
      },
      {
        fields: [
          {
            key: "remark",
            label: t("문서비고"),
            dataColspan: 7,
            render: () => (
              <FormTextArea
                name="remark"
                label=""
                autoSize={{ minRows: 2, maxRows: 4 }}
                mode={mode}
              />
            ),
          },
        ],
      },
    ],
    [
      mode,
      selectedForm,
      categoryOptions,
      groupOptions,
      docCatOptions,
      retentionOptions,
      securityOptions,
      deptOptions,
      t,
    ]
  );

  return (
    <ApprovalDetailPanel>
      <DataForm
        form={form}
        tableRows={tableRows}
        tableData={selectedForm as Record<string, unknown>}
        mode={mode}
        onValuesChange={handleValuesChange}
        thWidth="120px"
        className="approval-detail-panel"
        actionButtonGroup={{
          customButtons: [
            <FormButton
              key="design"
              icon={<CodeOutlined />}
              onClick={() => setIsDesignerModalOpen(true)}
              disabled={!selectedForm}
            >
              {t("양식 디자인 (소스)")}
            </FormButton>,
          ],
          onButtonClick: {
            create: resetForm,
            edit: () => selectedForm && setMode("edit"),
            save: handleSave,
            delete: handleDelete,
            copy: copyForm,
          },
          hideButtons:
            mode === "view" ? ["save"] : ["create", "edit", "copy", "delete"],
        }}
      />

      {/* Receiver Line Modal */}
      {selectedForm && (
        <ReceiverLineModal
          open={isReceiverModalOpen}
          onClose={() => setIsReceiverModalOpen(false)}
          initialReceivers={selectedForm.receiverList || []}
          appFormId={selectedForm.id ? String(selectedForm.id) : undefined}
          onSave={(receivers) => {
            const updates: any = { receiverList: receivers };

            // If receivers exist, set the Receive Dept Code
            if (receivers && receivers.length > 0) {
              const deptCode = receivers[0].receiverDeptCode;
              updates.receiveDeptCode = deptCode;

              // Also update form instance for UI reflection if needed
              form.setFieldValue("receiveDeptCode", deptCode);
            }

            setSelectedForm({ ...selectedForm, ...updates });
            setIsReceiverModalOpen(false);
          }}
        />
      )}

      {/* Form Designer Modal */}
      {selectedForm && (
        <FormDesignerModal
          open={isDesignerModalOpen}
          onClose={() => setIsDesignerModalOpen(false)}
          onSave={(content) => {
            setSelectedForm({ ...selectedForm, formContent: content });
            // If in view mode, switch to edit mode to allow saving changes
            if (mode === "view") {
              setMode("edit");
            }
          }}
          initialContent={selectedForm.formContent}
        />
      )}
    </ApprovalDetailPanel>
  );
};

const ApprovalDetailPanel = styled(DetailPanelContainer)`
  .approval-detail-panel {
    .detail-view__table table th,
    .detail-view__table table td .ant-typography {
      font-size: 13px;
    }
  }
  .detail-view__actions-group--right {
    .ant-btn {
      font-size: 13px;
      height: 28px;
      padding-inline: 12px;
      &.save {
        background-color: #e02f2f;
        border-color: #e02f2f;
        &:hover {
          background-color: #e02f2f;
          border-color: #e02f2f;
          color: white;
        }
      }
    }
  }
`;

export default FormDetailPanel;
