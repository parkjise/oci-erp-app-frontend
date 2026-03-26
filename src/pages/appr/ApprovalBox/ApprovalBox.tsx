import { useEffect, useState, useMemo } from "react";
import {
  Container,
  Header,
  TitleArea,
  YearSelectWrapper,
  MainGridWrapper,
  DetailPanelWrapper,
  TabHeader,
  TabItem,
} from "../ApprovalInbox/ApprovalInbox.styles"; // Reuse styles
import FormAgGrid from "@components/ui/form/AgGrid";
import Button from "@components/ui/form/Button";
import Select from "@components/ui/form/Select";
import Input from "@components/ui/form/Input";
import useApprovalStore from "@app/store/useApprovalStore";
import { AppDocumentDto } from "@app/types/approval";
import { Form, Tag } from "antd";
import { ColDef } from "ag-grid-community";
import { useTranslation } from "react-i18next";

import { useLocation } from "react-router-dom"; // Added
import { formatDateTime } from "@app/utils/dateUtils";
import { openApprDetail } from "@app/utils/windowUtils";
// import ApprovalReceiverTable from "@app/components/ApprovalDetail/ApprovalReceiverTable"; // Not used directly here

interface ApprovalBoxProps {
  title?: string; // Added back as per previous fix
  boxType?: "DRAFT" | "COMPLETED" | "RECEIVED"; // Optional now
}

const ApprovalBox: React.FC<ApprovalBoxProps> = ({
  title: propTitle,
  boxType,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const {
    draftList,
    completedList,
    receivedList,
    inboxList, // Fallback
    // selectedDocDetail, // Removed
    // setSearchParams, // Removed from store
    fetchBoxList,
    fetchCommonCodes,
    docStatusOptions,
    getDocDetail, // Added
  } = useApprovalStore();

  const [activeTab, setActiveTab] = useState<"STATUS" | "REF" | "RECEIVE">(
    "STATUS",
  );

  // Local State
  const [selectedDocDetail, setSelectedDocDetail] =
    useState<AppDocumentDto | null>(null);

  // Use Location to determine boxType if not passed (Federation support)
  const location = useLocation();
  const effectiveBoxType = useMemo(() => {
    if (boxType) return boxType;
    if (location.pathname.includes("receive")) return "RECEIVED";
    if (location.pathname.includes("draft")) return "DRAFT";
    if (location.pathname.includes("approved")) return "COMPLETED";
    return "INBOX"; // Fallback
  }, [boxType, location]);

  // Select correct list
  const currentDocList = useMemo(() => {
    switch (effectiveBoxType) {
      case "DRAFT":
        return draftList;
      case "COMPLETED":
        return completedList;
      case "RECEIVED":
        return receivedList;
      default:
        return inboxList;
    }
  }, [effectiveBoxType, draftList, completedList, receivedList, inboxList]);

  const title = useMemo(() => {
    if (propTitle) return propTitle;
    switch (effectiveBoxType) {
      case "DRAFT":
        return t("기안 문서");
      case "COMPLETED":
        return t("결재한 문서");
      case "RECEIVED":
        return t("수신/참조 문서");
      default:
        return t("문서함");
    }
  }, [effectiveBoxType, t, propTitle]);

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

  // Initial Fetch & Change Type
  useEffect(() => {
    // Clear selection
    setSelectedDocDetail(null);

    fetchCommonCodes(); // Ensure codes are fetched
    onSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveBoxType]); // Re-fetch when boxType changes

  const onYearChange = (val: string) => {
    form.setFieldsValue({ year: val });
    onSearch();
  };

  const onSearch = () => {
    const values = form.getFieldsValue();
    // Ensure default year if not set
    const year = values.year || new Date().getFullYear().toString();

    const params = {
      year: year,
      searchType: values.searchType || "TITLE",
      keyword: values.keyword,
    };
    fetchBoxList(effectiveBoxType as any, params);
  };

  const onRowClick = async (event: any) => {
    const docData = event.data as AppDocumentDto;
    // Fetch Detail
    if (docData.docId) {
      const detail = await getDocDetail(docData.docId);
      setSelectedDocDetail(detail);
    }

    const token = sessionStorage.getItem("access_token");
    openApprDetail(docData, token);
  };

  // --- Grid Definitions ---
  const mainColDefs: ColDef[] = useMemo(() => {
    const cols: ColDef[] = [
      {
        field: "statusCode",
        headerName: t("상태"),
        width: 100,
        cellRenderer: (params: any) => {
          const status = params.value;
          // Use local state for reactivity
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
        cellStyle: { fontWeight: "600", cursor: "pointer", color: "#434343" },
        // cellStyle: { fontWeight: "600", cursor: "pointer", color: "#1890ff" },
      },
    ];

    // Add Drafter info if NOT draft box
    if (effectiveBoxType !== "DRAFT") {
      cols.push({ field: "writerDeptName", headerName: t("부서"), width: 120 });
      cols.push({ field: "writerName", headerName: t("기안자"), width: 100 });
    }

    cols.push({ field: "formName", headerName: t("양식명"), width: 120 });

    cols.push({
      field: "submittedAt",
      headerName: t("상신일"),
      width: 120,
      valueFormatter: (p: any) => (p.value ? p.value.substring(0, 10) : "-"),
    });

    if (effectiveBoxType === "COMPLETED") {
      cols.push({
        field: "completedAt",
        headerName: t("결재일"),
        width: 120,
        valueFormatter: (p: any) => (p.value ? p.value.substring(0, 10) : "-"),
      });
    }

    return cols;
  }, [t, effectiveBoxType, docStatusOptions]);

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
          return <Tag color="default">{t("대기")}</Tag>;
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
      { field: "receiverPosition", headerName: t("직위"), width: 100 },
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
        valueFormatter: (p: any) =>
          p.value ? p.value.substring(0, 16).replace("T", " ") : "-",
      },
    ],
    [t],
  );

  const approverList = useMemo(() => {
    if (!selectedDocDetail?.approverList) return [];
    return selectedDocDetail.approverList
      .filter((a) => a.approvalGbCode !== "S") // Exclude Drafter if needed
      .sort((a, b) => (a.approverOrder || 0) - (b.approverOrder || 0));
  }, [selectedDocDetail]);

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

        {/* Main Grid */}
        <MainGridWrapper>
          <div className="main-grid__header">
            <div className="main-grid__search">
              <Select
                name="searchType"
                label={t("검색조건")}
                options={[{ label: t("제목"), value: "TITLE" }] as any}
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
          </div>
          <DetailPanelWrapper>
            <FormAgGrid
              columnDefs={mainColDefs}
              rowData={currentDocList}
              rowSelection="single"
              onRowClicked={onRowClick}
              pagination={true}
              paginationPageSize={10}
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
            )}
            {activeTab !== "STATUS" && (
              <div style={{ flex: 1, padding: "0px" }}>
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
          </DetailPanelWrapper>
        </MainGridWrapper>
      </Form>
    </Container>
  );
};

export default ApprovalBox;
