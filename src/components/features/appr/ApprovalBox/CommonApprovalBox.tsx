import React, {
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import {
  Container,
  Header,
  TitleArea,
  YearSelectWrapper,
  MainGridWrapper,
  DetailPanelWrapper,
  TabHeader,
  TabItem,
} from "@app/pages/appr/ApprovalInbox/ApprovalInbox.styles";
import FormAgGrid from "@components/ui/form/AgGrid";
import Button from "@components/ui/form/Button";
import Select from "@components/ui/form/Select";
import Input from "@components/ui/form/Input";
import useApprovalStore from "@app/store/useApprovalStore";
import { AppDocumentDto } from "@app/types/approval";
import { Form, Tag, Modal, Input as AntInput } from "antd";
import { ColDef } from "ag-grid-community";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { formatDateTime } from "@app/utils/dateUtils";
import { openApprDetail } from "@app/utils/windowUtils";

const { TextArea } = AntInput;

interface CommonApprovalBoxProps {
  title?: string;
  boxType: "INBOX" | "DRAFT" | "COMPLETED" | "RECEIVED";
  enableBatchApprove?: boolean;
}

const CommonApprovalBox: React.FC<CommonApprovalBoxProps> = ({
  title: propTitle,
  boxType,
  enableBatchApprove = false,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const {
    inboxList,
    draftList,
    completedList,
    receivedList,
    positionOptions,
    fetchBoxList,
    batchApprove,
    approvalTypeOptions,
    docStatusOptions,
    fetchCommonCodes,
    getDocDetail,
  } = useApprovalStore();

  const [activeTab, setActiveTab] = useState<"STATUS" | "REF" | "RECEIVE">(
    "STATUS",
  );
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchComment, setBatchComment] = useState("");

  // Local State for Isolation
  const [selectedDocIds, setSelectedDocIds] = useState<number[]>([]);
  const [selectedDocDetail, setSelectedDocDetail] =
    useState<AppDocumentDto | null>(null);

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 5; i++) {
      years.push({
        label: `${currentYear - i}년`,
        value: String(currentYear - i),
      });
    }
    return years;
  }, []);

  const title = useMemo(() => {
    if (propTitle) return propTitle;
    switch (boxType) {
      case "DRAFT":
        return t("기안 문서");
      case "COMPLETED":
        return t("결재한 문서");
      case "RECEIVED":
        return t("수신/참조 문서");
      default:
        return t("문서함");
    }
  }, [boxType, t, propTitle]);

  // Select correct list
  const currentDocList = useMemo(() => {
    switch (boxType) {
      case "DRAFT":
        return draftList;
      case "COMPLETED":
        return completedList;
      case "RECEIVED":
        return receivedList;
      case "INBOX":
        return inboxList;
      default:
        return inboxList;
    }
  }, [boxType, draftList, completedList, receivedList, inboxList]);

  // Track selected doc for listener to avoid stale closure without triggering re-fetch
  const selectedDocRef = useRef<AppDocumentDto | null>(null);
  useEffect(() => {
    selectedDocRef.current = selectedDocDetail;
  }, [selectedDocDetail]);

  const loadData = useCallback(() => {
    const values = form.getFieldsValue();
    const params = {
      year: values.year || new Date().getFullYear().toString(),
      searchType: values.searchType || "TITLE",
      keyword: values.keyword,
    };
    fetchBoxList(boxType, params);
  }, [boxType, fetchBoxList, form]);

  // Initial Fetch
  useEffect(() => {
    // Clear selection on mount
    setSelectedDocDetail(null);
    setSelectedDocIds([]);

    fetchCommonCodes();
    loadData();
  }, [fetchCommonCodes, loadData]); // Removed clearSelection dependency

  // Message Listener
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === "APPROVAL_COMPLETE") {
        loadData();
        // Also refresh detail if the specific doc is currently selected
        if (
          selectedDocRef.current?.docId &&
          String(selectedDocRef.current.docId) === String(event.data.docId)
        ) {
          setSelectedDocDetail(null); // Clear selection
        }
      }
    };
    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [loadData]);

  const onYearChange = (val: string) => {
    form.setFieldsValue({ year: val });
    onSearch();
  };

  const onSearch = () => {
    loadData();
  };

  const onSelectionChanged = (event: any) => {
    if (!enableBatchApprove) return;
    const selectedRows = event.api.getSelectedRows();
    const ids = selectedRows.map((r: AppDocumentDto) => r.docId);
    setSelectedDocIds(ids);
  };

  const handleBatchApproveClick = () => {
    if (!selectedDocIds || selectedDocIds.length === 0) {
      alert(t("결재할 문서를 선택해주세요."));
      return;
    }
    setBatchComment("");
    setIsBatchModalOpen(true);
  };

  const handleBatchConfirm = async () => {
    if (!selectedDocIds || selectedDocIds.length === 0) return;
    await batchApprove(selectedDocIds, batchComment);
    setIsBatchModalOpen(false);
    setSelectedDocIds([]); // Clear selection after batch
    loadData();
  };

  const onRowClick = async (event: any) => {
    const docData = event.data as AppDocumentDto;
    // Fetch detail
    if (docData.docId) {
      const detail = await getDocDetail(docData.docId);
      setSelectedDocDetail(detail);
    }

    // Open full detail top popup if not in batch mode
    if (!enableBatchApprove) {
      const token = sessionStorage.getItem("access_token");
      openApprDetail(docData, token);
    }
  };

  const openDetailPopup = (docData: AppDocumentDto) => {
    const token = sessionStorage.getItem("access_token");
    openApprDetail(docData, token);
  };

  const mainColDefs: ColDef[] = useMemo(() => {
    const cols: ColDef[] = [
      {
        field: "docId",
        headerName: t("문서ID"),
        width: 120,
        minWidth: 120,
        maxWidth: 120,
        cellStyle: { textAlign: "center" },
        // @ts-ignore
        bodyAlign: "center",
        headerAlign: "center",
      },
      {
        field: "statusCode",
        headerName: t("상태"),
        width: 150,
        minWidth: 150,
        maxWidth: 150,
        cellStyle: {
          textAlign: "center",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        // @ts-ignore
        bodyAlign: "center",
        headerAlign: "center",
        cellRenderer: (params: any) => {
          const status = params.value;
          const found = docStatusOptions.find((opt) => opt.value === status);
          if (found) {
            let color = "default";
            if (status === "3" || status === "7") color = "green";
            else if (status === "2" || status === "6") color = "blue";
            else if (status === "4" || status === "8") color = "red";
            else if (status === "5") color = "orange";
            return <Tag color={color}>{found.label}</Tag>;
          }
          return <Tag>{status}</Tag>;
        },
      },
      {
        field: "docTitle",
        headerName: t("문서"),
        flex: 2,
        cellStyle: {
          fontWeight: "500",
          cursor: "pointer",
          color: "#434343",
          textAlign: "left",
        },
        // @ts-ignore
        bodyAlign: "left",
        headerAlign: "center",
        onCellClicked: (params: any) => {
          openDetailPopup(params.data);
        },
        cellRenderer: (params: any) => {
          return <span>{params.value}</span>;
        },
      },
      { field: "writerDeptName", headerName: t("부서"), width: 120 },
      {
        field: "paymentPlanDate",
        headerName: t("지급예정일"),
        width: 120,
        valueFormatter: (p: any) => (p.value ? p.value.substring(0, 10) : ""),
      },
      { field: "writerName", headerName: t("기안자"), width: 100 },
      {
        headerName: t("결재자"),
        width: 100,
        valueGetter: (params: any) => {
          return params.data.currApproverName || "-";
        },
      },
      { field: "formName", headerName: t("문서유형"), width: 120 },
    ];

    if (enableBatchApprove) {
      cols.unshift({
        headerCheckboxSelection: true,
        checkboxSelection: true,
        width: 50,
        pinned: "left",
      });
    }
    return cols;
  }, [t, boxType, enableBatchApprove, docStatusOptions]);

  const detailColDefs: ColDef[] = useMemo(
    () => [
      { field: "approverName", headerName: t("이름"), width: 100 },
      {
        field: "approverPosition",
        headerName: t("직위"),
        width: 100,
        valueFormatter: (params) => {
          const found = positionOptions.find(
            (opt) => String(opt.value) === String(params.value),
          );
          return found ? found.label : params.value;
        },
      },
      { field: "approverDeptName", headerName: t("부서"), width: 120 },
      {
        field: "approvalTypeCode",
        headerName: t("유형"),
        width: 100,
        valueFormatter: (params) => {
          const found = approvalTypeOptions.find(
            (opt) => String(opt.value) === String(params.value),
          );
          return found ? found.label : params.value;
        },
      },
      {
        field: "approvalResultCode",
        headerName: t("상태"),
        width: 100,
        minWidth: 100,
        maxWidth: 100,
        cellStyle: {
          textAlign: "center",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        // @ts-ignore
        bodyAlign: "center",
        headerAlign: "center",
        cellRenderer: (params: any) => {
          // Support both legacy (APPROVE/REJECT) and new (1/2) codes
          if (params.value === "APPROVE" || params.value === "1")
            return <Tag color="green">{t("승인")}</Tag>;
          if (params.value === "REJECT" || params.value === "2")
            return <Tag color="red">{t("반려")}</Tag>;
          return <Tag color="default">{t("대기")}</Tag>;
        },
      },
      {
        field: "approvedAt",
        headerName: t("결재시간"),
        width: 160,
        valueFormatter: (p: any) => formatDateTime(p.value),
      },
      {
        field: "comment",
        headerName: t("결재의견"),
        flex: 1,
        bodyAlign: "left",
      },
    ],
    [t, approvalTypeOptions, positionOptions],
  );

  const refColDefs: ColDef[] = useMemo(
    () => [
      { field: "receiverName", headerName: t("이름"), width: 100 },
      {
        field: "receiverPosition",
        headerName: t("직위"),
        width: 100,
        valueFormatter: (params) => {
          const found = positionOptions.find(
            (opt) => String(opt.value) === String(params.value),
          );
          return found ? found.label : params.value;
        },
      },
      { field: "receiverDeptName", headerName: t("부서"), width: 120 },
      {
        field: "isProcessed",
        headerName: t("상태"),
        width: 100,
        minWidth: 100,
        maxWidth: 100,
        cellStyle: {
          textAlign: "center",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        },
        // @ts-ignore
        bodyAlign: "center",
        headerAlign: "center",
        cellRenderer: (p: any) =>
          p.value === "Y" ? (
            <Tag color="green">{t("확인")}</Tag>
          ) : (
            <Tag color="default">{t("미확인")}</Tag>
          ),
      },
      {
        field: "processedAt",
        headerName: t("확인시간"),
        width: 160,
        valueFormatter: (p: any) => formatDateTime(p.value),
      },
    ],
    [t, positionOptions],
  );

  // Data Preparation
  const approverList = useMemo(() => {
    if (!selectedDocDetail?.approverList) return [];
    return selectedDocDetail.approverList
      .filter((a) => a.approvalGbCode !== "S")
      .sort((a, b) => (a.approverOrder || 0) - (b.approverOrder || 0));
  }, [selectedDocDetail]);

  const refereeList = selectedDocDetail?.refereeList || [];
  const receiverList = selectedDocDetail?.receiverList || [];

  return (
    <Container>
      <Form
        form={form}
        component={false}
        initialValues={{
          year: new Date().getFullYear().toString(),
          searchType: "TITLE",
          pageSize: 10,
        }}
      >
        <Header>
          <TitleArea>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h2>{title}</h2>
              <YearSelectWrapper>
                {/* @ts-ignore */}
                <Select
                  name="year"
                  label=""
                  options={yearOptions}
                  onChange={onYearChange}
                  style={{ width: "100%", height: 36, marginLeft: 10 }}
                />
              </YearSelectWrapper>
            </div>
          </TitleArea>
        </Header>

        <MainGridWrapper>
          <div className="main-grid__header main-approval--header">
            <div className="main-grid__search approval-search--header">
              <Select
                name="searchType"
                label={t("검색조건")}
                options={
                  [
                    { label: t("제목"), value: "TITLE" },
                    { label: t("기안자"), value: "DRAFTER" },
                  ] as any
                }
                style={{ width: "100px" }}
              />
              <div className="search-conditions">
                <Input
                  name="keyword"
                  placeholder={t("검색어")}
                  style={{ width: "200px" }}
                  onPressEnter={onSearch}
                />
                <Button onClick={onSearch}>{t("검색")}</Button>
              </div>
            </div>
            {enableBatchApprove && (
              <Button onClick={handleBatchApproveClick}>{t("선택결재")}</Button>
            )}
          </div>
          <DetailPanelWrapper style={{ flex: 2 }}>
            <FormAgGrid
              columnDefs={mainColDefs}
              rowData={currentDocList} // Updated from docList
              rowSelection={enableBatchApprove ? "multiple" : "single"}
              onRowClicked={onRowClick}
              onSelectionChanged={onSelectionChanged}
              pagination={true}
              paginationPageSize={10}
              suppressRowClickSelection={enableBatchApprove}
              getRowId={(params: any) => params.data.docId.toString()}
            />
          </DetailPanelWrapper>
          <DetailPanelWrapper>
            <TabHeader>
              <TabItem
                active={activeTab === "STATUS"}
                onClick={() => setActiveTab("STATUS")}
              >
                {t("결재현황")}
              </TabItem>
              <TabItem
                active={activeTab === "REF"}
                onClick={() => setActiveTab("REF")}
              >
                {t("참조")} ({refereeList.length})
              </TabItem>
              <TabItem
                active={activeTab === "RECEIVE"}
                onClick={() => setActiveTab("RECEIVE")}
              >
                {t("수신현황")} ({receiverList.length})
              </TabItem>
            </TabHeader>

            {activeTab === "STATUS" ? (
              <div style={{ flex: 1, padding: "0px" }}>
                <FormAgGrid
                  key={selectedDocDetail?.docId || "empty"}
                  columnDefs={detailColDefs}
                  rowData={approverList}
                  headerHeight={32}
                  rowHeight={32}
                  pagination={false}
                  getRowId={(params: any) => String(params.data.approverId)}
                />
              </div>
            ) : activeTab === "REF" ? (
              <div style={{ flex: 1, padding: "0px" }}>
                <FormAgGrid
                  key={`ref-${selectedDocDetail?.docId || "empty"}`}
                  columnDefs={refColDefs}
                  rowData={refereeList}
                  headerHeight={32}
                  rowHeight={32}
                  pagination={false}
                  getRowId={(params: any) => String(params.data.receiverId)}
                />
              </div>
            ) : (
              <div style={{ flex: 1, padding: "0px" }}>
                <FormAgGrid
                  key={`recv-${selectedDocDetail?.docId || "empty"}`}
                  columnDefs={refColDefs} // Using same defs per original
                  rowData={receiverList}
                  headerHeight={32}
                  rowHeight={32}
                  pagination={false}
                  getRowId={(params: any) => String(params.data.receiverId)}
                />
              </div>
            )}
          </DetailPanelWrapper>
        </MainGridWrapper>

        {enableBatchApprove && (
          <Modal
            title={t("선택 결재 승인")}
            open={isBatchModalOpen}
            onOk={handleBatchConfirm}
            onCancel={() => setIsBatchModalOpen(false)}
            okText={t("승인")}
            cancelText={t("취소")}
          >
            <p>
              {t("총")} {selectedDocIds.length}
              {t("건의 문서를 승인 하시겠습니까?")}
            </p>
            <TextArea
              rows={4}
              value={batchComment}
              onChange={(e) => setBatchComment(e.target.value)}
              placeholder={t("승인 의견을 입력하세요.")}
            />
          </Modal>
        )}
      </Form>
    </Container>
  );
};

export default CommonApprovalBox;
