import { useEffect, useState, useMemo } from "react";
import {
  Container,
  Header,
  TitleArea,
  YearSelectWrapper,
  FilterBar,
  MainGridWrapper,
  DetailPanelWrapper,
  TabHeader,
  TabItem,
} from "./ApprovalInbox.styles";
import FormAgGrid from "@components/ui/form/AgGrid";
import Button from "@components/ui/form/Button";
import Select from "@components/ui/form/Select";
import Input from "@components/ui/form/Input";
import useApprovalStore from "@app/store/useApprovalStore";
import { AppDocumentDto } from "@app/types/approval";
import { Form, Tag } from "antd";
import { ColDef } from "ag-grid-community";
import { useTranslation } from "react-i18next";

import { formatDateTime } from "@app/utils/dateUtils";
import { openApprDetail } from "@app/utils/windowUtils";
import ApprovalReceiverTable from "@app/components/ApprovalDetail/ApprovalReceiverTable";
import { Modal, Input as AntInput } from "antd";

const { TextArea } = AntInput;

const ApprovalInbox = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const {
    inboxList,
    fetchBoxList,
    fetchCommonCodes,
    getDocDetail,
    batchApprove,
  } = useApprovalStore();

  const [activeTab, setActiveTab] = useState<"STATUS" | "REF" | "RECEIVE">(
    "STATUS",
  );
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchComment, setBatchComment] = useState("");

  // Local State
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

  // Initial Fetch
  useEffect(() => {
    // Clear selection
    setSelectedDocDetail(null);
    setSelectedDocIds([]);

    fetchCommonCodes(); // Fetch codes
    onSearch(); // Initial Search
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Year Change
  const onYearChange = (val: string) => {
    form.setFieldsValue({ year: val });
    onSearch();
  };

  // Handle Search
  const onSearch = () => {
    const values = form.getFieldsValue();
    const params = {
      year: values.year || new Date().getFullYear().toString(),
      searchType: values.searchType || "TITLE",
      keyword: values.keyword,
    };
    fetchBoxList("INBOX", params);
  };

  const onSelectionChanged = (event: any) => {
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
    setSelectedDocIds([]);
    onSearch(); // Refresh
  };

  const onRowClick = async (event: any) => {
    const docData = event.data as AppDocumentDto;
    if (docData.docId) {
      const detail = await getDocDetail(docData.docId);
      setSelectedDocDetail(detail);
    }
  };

  // --- Grid Definitions ---
  const mainColDefs: ColDef[] = useMemo(
    () => [
      {
        field: "statusCode",
        headerName: t("상태"),
        width: 100,
        cellRenderer: (params: any) => {
          const status = params.value;
          const { docStatusOptions } = useApprovalStore.getState();
          const found = docStatusOptions.find((opt) => opt.value === status);

          if (found) {
            let color = "default";
            if (status === "3" || status === "7") color = "green";
            else if (status === "2" || status === "6") color = "blue";
            else if (status === "4" || status === "8") color = "red";
            else if (status === "5") color = "orange"; // Reading/Received?
            return <Tag color={color}>{found.label}</Tag>;
          }
          // Fallback
          return <Tag>{status}</Tag>;
        },
      },
      {
        field: "docTitle",
        headerName: t("문서"),
        flex: 2,
        cellStyle: { fontWeight: "bold", cursor: "pointer", color: "#1890ff" },
      },
      { field: "writerDeptName", headerName: t("부서"), width: 120 },
      { field: "writerName", headerName: t("기안자"), width: 100 },
      { field: "formName", headerName: t("양식명"), width: 120 },
      {
        field: "submittedAt",
        headerName: t("상신일"),
        width: 120,
        valueFormatter: (p: any) => (p.value ? p.value.substring(0, 10) : ""),
      },
    ],
    [t],
  );

  const detailColDefs: ColDef[] = useMemo(
    () => [
      { field: "approverName", headerName: t("이름"), width: 100 },
      { field: "approverPosition", headerName: t("직위"), width: 100 },
      { field: "approverDeptName", headerName: t("부서"), width: 120 },
      { field: "approvalTypeCode", headerName: t("유형"), width: 100 },
      {
        field: "approvalResultCode",
        headerName: t("상태"),
        width: 100,
        cellRenderer: (params: any) => {
          if (params.value === "APPROVE")
            return <Tag color="green">{t("승인")}</Tag>;
          if (params.value === "REJECT")
            return <Tag color="red">{t("반려")}</Tag>;
          return params.value || "-";
        },
      },
      {
        field: "updatedAt",
        headerName: t("결재시간"),
        width: 160,
        valueFormatter: (p: any) => formatDateTime(p.value),
      },
      { field: "comment", headerName: t("결재의견"), flex: 1 },
    ],
    [t],
  );

  const receiverColDefs: ColDef[] = useMemo(
    () => [
      { field: "receiverName", headerName: t("이름"), width: 100 },
      {
        field: "receiverPosition",
        headerName: t("직위"),
        width: 100,
        cellRenderer: (params: any) => {
          const val = params.value;
          const { positionOptions } = useApprovalStore.getState();
          const found = positionOptions.find(
            (opt: any) => String(opt.value) === String(val),
          );
          return found ? found.label : val;
        },
      },
      { field: "receiverDeptName", headerName: t("부서"), width: 120 },
      {
        field: "isProcessed",
        headerName: t("상태"),
        width: 80,
        cellRenderer: (params: any) => {
          return params.value === "Y" ? (
            <Tag color="green">{t("확인")}</Tag>
          ) : (
            <Tag>{t("미확인")}</Tag>
          );
        },
      },
      {
        field: "processedAt",
        headerName: t("확인시간"),
        flex: 1,
        valueFormatter: (p: any) => formatDateTime(p.value),
      },
    ],
    [t],
  );

  // --- Handlers ---
  // Old onRowClick removed
  const openDetailPopup = (docData: AppDocumentDto) => {
    const token = sessionStorage.getItem("access_token");
    openApprDetail(docData, token);
  };

  const closeModal = () => {
    setIsDetailModalOpen(false);
  };

  const approverList = selectedDocDetail?.approverList || [];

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
        {/* Header Area */}
        <Header>
          <TitleArea>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <h2>{t("결재할 문서")}</h2>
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

        {/* Filter / Toolbar */}
        {/* <FilterBar>
          <div className="right-filters">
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
            <Input
              name="keyword"
              placeholder={t("검색어")}
              style={{ width: "200px" }}
              onPressEnter={onSearch}
            />
            <Button onClick={onSearch}>{t("검색")}</Button>
            <Select
              name="pageSize"
              label={t("페이지크기")}
              options={[10, 20, 50].map((v) => ({ label: v, value: v })) as any}
              style={{ width: "80px" }}
            />
          </div>
        </FilterBar> */}

        {/* Main Grid */}
        <MainGridWrapper>
          <div className="main-grid__header">
            <div className="main-grid__search">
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
              <Input
                name="keyword"
                placeholder={t("검색어")}
                style={{ width: "200px" }}
                onPressEnter={onSearch}
              />
              <Button onClick={onSearch}>{t("검색")}</Button>
            </div>
            <Button onClick={handleBatchApproveClick}>{t("선택결재")}</Button>
          </div>
          <DetailPanelWrapper>
            <FormAgGrid
              columnDefs={mainColDefs}
              rowData={inboxList} // Updated from docList
              rowSelection="multiple"
              onRowClicked={onRowClick}
              onSelectionChanged={onSelectionChanged}
              pagination={true}
              paginationPageSize={10}
              suppressRowClickSelection={true}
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
                {t("참조")} ({selectedDocDetail?.refereeList?.length || 0})
              </TabItem>
              <TabItem
                active={activeTab === "RECEIVE"}
                onClick={() => setActiveTab("RECEIVE")}
              >
                {t("수신현황")} ({selectedDocDetail?.receiverList?.length || 0})
              </TabItem>
            </TabHeader>
            {activeTab === "STATUS" && (
              <div className="active-tab">
                <FormAgGrid
                  columnDefs={detailColDefs}
                  rowData={approverList}
                  headerHeight={32}
                  rowHeight={32}
                  pagination={false}
                />
              </div>
            )}
            {activeTab !== "STATUS" && (
              <div className="active-tab">
                <FormAgGrid
                  key={activeTab}
                  columnDefs={receiverColDefs}
                  rowData={
                    activeTab === "REF"
                      ? selectedDocDetail?.refereeList || []
                      : selectedDocDetail?.receiverList || []
                  }
                  headerHeight={32}
                  rowHeight={32}
                  pagination={false}
                  getRowId={(params: any) =>
                    params.data.receiverId || String(Math.random())
                  }
                />
              </div>
            )}
            // ... );
          </DetailPanelWrapper>
        </MainGridWrapper>

        {/* Detail Panel (Keep Side Panel for Quick View if desired, but user focused on Detail Screen) 
          I will keep it for now as it provides context before opening full modal if clicked differently, 
          but currently onRowClick opens modal. 
          Actually, let's keep the side panel as "Quick View" but maybe not auto-open modal?
          Or just make onRowClick open Modal. The user screenshot implies a separate window.
          For now, onRowClick -> Open Modal.
      */}

        {/* Detail Modal */}
        {/* Batch Approval Modal */}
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
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setBatchComment(e.target.value)
            }
            placeholder={t("승인 의견을 입력하세요.")}
          />
        </Modal>
      </Form>
    </Container>
  );
};

export default ApprovalInbox;
