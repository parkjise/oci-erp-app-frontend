import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  Button,
  Input,
  Table,
  DatePicker,
  Row,
  Col,
  Space,
  Card,
  Select,
  message,
} from "antd";
import {
  SearchOutlined,
  RightOutlined,
  LeftOutlined,
  UpOutlined,
  DownOutlined,
  CloseOutlined,
  FileSearchOutlined,
} from "@ant-design/icons";
import styled from "styled-components";
import dayjs from "dayjs";
import { AppDocumentDto } from "@app/types/approval";
import { approvalApi } from "@app/apis/approval.api";
import { FormButton, FormInput, FormAgGrid } from "@components/ui/form";
import * as mixins from "@styles/mixins";
import type { ColDef, ValueFormatterParams } from "ag-grid-community";
import ApprovalDetailViewer from "./ApprovalDetailViewer"; // Import Viewer

const { RangePicker } = DatePicker;
const { Option } = Select;

// Styled Components for Layout
const ModalBody = styled.div`
  display: flex;
  height: 600px;
  gap: 5px;
`;

const LeftPane = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  ${mixins.Card()}
`;

const RightPane = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  ${mixins.Card()}
`;

const PaneHeader = styled.div`
  padding: 8px 12px;
  border-bottom: 1px solid #e8e8e8;
  font-size: 13px; // Match ApprLineSelectionModal
  color: #434343;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 48px;
`;

const SearchArea = styled.div`
  padding: 12px;
  background: #fff;
  border-bottom: 1px solid #d9d9d9;
`;

const TransferActions = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 8px;
`;

const GridArea = styled.div`
  flex: 1;
  overflow: auto;
  .ag-root-wrapper {
    border: none;
  }
`;

const FooterButtonContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  & .ant-btn.navy {
    color: ${({ theme }) => theme.colors.white};
    font-size: 13px;
    background-color: #3d5a8b;
    border: 1px solid #3d5a8b;
    &:hover,
    &:active,
    &:focus {
      color: ${({ theme }) => theme.colors.white};
      background-color: #35507d;
      border: 1px solid #35507d;
    }
  }
`;

interface RelatedDocSelectionModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (selectedDocs: AppDocumentDto[]) => void;
  initialSelectedDocs?: AppDocumentDto[]; // Changed to accept full dto for simplicity, or handle mapping
  disableRemove?: boolean;
}

export const RelatedDocSelectionModal: React.FC<
  RelatedDocSelectionModalProps
> = ({ open, onClose, onConfirm, initialSelectedDocs = [], disableRemove = false }) => {
  // State for Search
  const [searchParams, setSearchParams] = useState({
    docBox: "COMPLETED",
    docNo: "",
    docTitle: "",
    drafter: "",
    dateRange: [dayjs().subtract(1, "month"), dayjs()] as [
      dayjs.Dayjs,
      dayjs.Dayjs,
    ],
  });

  // State for Lists
  const [sourceList, setSourceList] = useState<AppDocumentDto[]>([]);
  const [selectedList, setSelectedList] =
    useState<AppDocumentDto[]>(initialSelectedDocs);
  // Grid APIs
  const [sourceGridApi, setSourceGridApi] = useState<any>(null);
  const [targetGridApi, setTargetGridApi] = useState<any>(null);

  // Track previous open state to detect "opening" transition
  const prevOpen = useRef(open);

  // View Document State
  const [viewDocData, setViewDocData] = useState<AppDocumentDto | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Search Implementation
  const handleSearch = async (overrideSelectedList?: AppDocumentDto[]) => {
    const currentSelected = overrideSelectedList || selectedList;
    if (sourceGridApi) sourceGridApi.showLoadingOverlay();
    try {
      // Mock API call or Real API call
      // In a real scenario: await approvalApi.searchRelatedDocs(params);
      // For now, let's simulate or use an existing list API if suitable
      // Use new attach-search API
      const params = {
        docTitle: searchParams.docTitle,
        docNo: searchParams.docNo,
        writerName: searchParams.drafter,
        startDate: searchParams.dateRange?.[0]?.format("YYYY-MM-DD"),
        endDate: searchParams.dateRange?.[1]?.format("YYYY-MM-DD"),
      };

      const res = await approvalApi.getAttachboxList(params);
      if (res.success && res.data) {
        // Filter out already selected docs
        const filtered = res.data.filter(
          (d: AppDocumentDto) =>
            !currentSelected.some((sel) => sel.docId === d.docId),
        );
        setSourceList(filtered);
      } else {
        setSourceList([]);
      }
    } catch (e) {
      console.error(e);
      message.error("검색 중 오류가 발생했습니다.");
    } finally {
      if (sourceGridApi) sourceGridApi.hideOverlay();
    }
  };

  // Sync initialSelectedDocs when modal opens
  useEffect(() => {
    if (open && !prevOpen.current) {
      setSelectedList(initialSelectedDocs);
      handleSearch(initialSelectedDocs); // Auto search on open with new list
    }
    prevOpen.current = open;
  }, [open, initialSelectedDocs]);

  // View Document
  const handleViewDocument = async () => {
    const selectedRows = sourceGridApi?.getSelectedRows();
    if (!selectedRows || selectedRows.length !== 1) {
      message.warning("문서를 하나만 선택해주세요.");
      return;
    }
    const docId = selectedRows[0].docId;

    try {
      if (sourceGridApi) sourceGridApi.showLoadingOverlay();
      const res = await approvalApi.getDocDetail(docId);
      if (res.success) {
        setViewDocData(res.data);
        setIsViewModalOpen(true);
      } else {
        message.error(res.message || "문서 조회 실패");
      }
    } catch (e) {
      console.error(e);
      message.error("문서 조회 중 오류가 발생했습니다.");
    } finally {
      if (sourceGridApi) sourceGridApi.hideOverlay();
    }
  };

  // Move Right (Add)
  const handleMoveRight = () => {
    const selectedRows = sourceGridApi?.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) return;

    // Filter duplicates
    const newItems = selectedRows.filter(
      (item: AppDocumentDto) => !selectedList.some((sel) => sel.docId === item.docId)
    );

    if (newItems.length === 0) return;

    setSelectedList([...selectedList, ...newItems]);
    setSourceList(
      sourceList.filter((item) => !selectedRows.some((r: AppDocumentDto) => r.docId === item.docId))
    );
  };

  // Move Left (Remove)
  const handleMoveLeft = () => {
    const selectedRows = targetGridApi?.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) return;

    const removingIds = selectedRows.map((r: AppDocumentDto) => r.docId);
    setSelectedList(
      selectedList.filter((item) => !removingIds.includes(item.docId))
    );
    // Optionally add back to source if matches search? For now just remove.
  };

  // Remove One (X button)
  const handleRemoveOne = (docId: number) => {
    setSelectedList((prev) => prev.filter((p) => p.docId !== docId));
  };

  // Reorder
  const moveUp = () => {
    const selected = targetGridApi?.getSelectedRows();
    if (!selected || selected.length !== 1) return;

    const idx = selectedList.findIndex((x) => x.docId === selected[0].docId);
    if (idx <= 0) return;

    const newList = [...selectedList];
    [newList[idx - 1], newList[idx]] = [newList[idx], newList[idx - 1]];
    setSelectedList(newList);
  };

  const moveDown = () => {
    const selected = targetGridApi?.getSelectedRows();
    if (!selected || selected.length !== 1) return;

    const idx = selectedList.findIndex((x) => x.docId === selected[0].docId);
    if (idx === -1 || idx === selectedList.length - 1) return;

    const newList = [...selectedList];
    [newList[idx], newList[idx + 1]] = [newList[idx + 1], newList[idx]];
    setSelectedList(newList);
  };

  const defaultColDef: ColDef = {
    resizable: true,
    sortable: true,
    filter: false,
    suppressHeaderMenuButton: true,
    headerClass: "centered-header",
    cellStyle: { textAlign: "center" },
  };

  const checkboxColDef: ColDef = {
    headerName: "",
    field: "checkbox",
    width: 40,
    minWidth: 40,
    maxWidth: 40,
    pinned: undefined,
    checkboxSelection: true,
    headerCheckboxSelection: true,
    resizable: false,
    suppressSizeToFit: true,
    cellStyle: { display: "flex", justifyContent: "center", padding: 0 },
  };

  const columnsSource: ColDef[] = [
    checkboxColDef,
    { headerName: "제목", field: "docTitle", flex: 1, cellStyle: { textAlign: "left" } },
    { headerName: "기안자", field: "writerName", width: 80 },
    { headerName: "기안팀", field: "writerDeptName", width: 100 },
    { headerName: "문서번호", field: "docNo", width: 120 },
  ];

  const columnsTarget: ColDef[] = [
    checkboxColDef,
    { headerName: "문서명", field: "docTitle", flex: 1, cellStyle: { textAlign: "left" } },
  ];

  return (
    <Modal
      title="결재 문서 첨부"
      open={open}
      onCancel={onClose}
      onOk={() => onConfirm(selectedList)}
      width={1100}
      centered
      okText="확인"
      cancelText="취소"
      className="modal-layout"
      footer={
        <FooterButtonContainer>
          <FormButton onClick={onClose}>닫기</FormButton>
          <FormButton
            type="primary"
            onClick={() => onConfirm(selectedList)}
            className="navy"
          >
            저장
          </FormButton>
        </FooterButtonContainer>
      }
    >
      <div>
        <ModalBody>
          {/* Left Pane */}
          <LeftPane style={{ background: "white" }}>
            <PaneHeader>
              <Space>
                <span>문서함명:</span>
                <Select
                  defaultValue="COMPLETED"
                  style={{ width: 120 }}
                  size="small"
                  onChange={(v) =>
                    setSearchParams({ ...searchParams, docBox: v })
                  }
                >
                  <Option value="COMPLETED">결재 완료 함</Option>
                  <Option value="DRAFT">기안 함</Option>
                </Select>
              </Space>
              <Space size={5}>
                <FormButton size="small" onClick={() => handleSearch()}>
                  검색
                </FormButton>
                <FormButton size="small" onClick={handleViewDocument}>
                  문서보기
                </FormButton>
              </Space>
            </PaneHeader>

            <SearchArea>
              <Row gutter={[8, 8]}>
                <Col span={24}>
                  <RangePicker
                    style={{ width: "100%" }}
                    size="small"
                    value={searchParams.dateRange}
                    onChange={(vals) =>
                      setSearchParams({
                        ...searchParams,
                        dateRange: vals as any,
                      })
                    }
                  />
                </Col>
                <Col span={8}>
                  <FormInput
                    name=""
                    placeholder="문서번호"
                    value={searchParams.docNo}
                    onChange={(e) =>
                      setSearchParams({
                        ...searchParams,
                        docNo: e.target.value,
                      })
                    }
                  />
                </Col>
                <Col span={8}>
                  <FormInput
                    name=""
                    placeholder="제목"
                    value={searchParams.docTitle}
                    onChange={(e) =>
                      setSearchParams({
                        ...searchParams,
                        docTitle: e.target.value,
                      })
                    }
                  />
                </Col>
                <Col span={8}>
                  <FormInput
                    name=""
                    placeholder="기안자"
                    value={searchParams.drafter}
                    onChange={(e) =>
                      setSearchParams({
                        ...searchParams,
                        drafter: e.target.value,
                      })
                    }
                  />
                </Col>
              </Row>
            </SearchArea>

            <GridArea>
              <FormAgGrid
                columnDefs={columnsSource}
                rowData={sourceList}
                onGridReady={(params) => setSourceGridApi(params.api)}
                idField="docId"
                rowSelection="multiple"
                onRowDoubleClicked={(e) => {
                  if (!selectedList.some((s) => s.docId === e.data.docId)) {
                    setSelectedList([...selectedList, e.data]);
                    setSourceList(
                      sourceList.filter((s) => s.docId !== e.data.docId),
                    );
                  }
                }}
                gridOptions={{
                  headerHeight: 34,
                  rowHeight: 34,
                  pagination: false,
                  defaultColDef: { ...defaultColDef },
                }}
                enableFilter={false}
              />
            </GridArea>
          </LeftPane>

          {/* Center Actions */}
          <TransferActions>
            <FormButton
              icon={<RightOutlined />}
              onClick={handleMoveRight}
            // disabled state handling via grid api selection check usually, or simple onclick check
            />
            {/* <Button icon={<LeftOutlined />} onClick={handleMoveLeft} disabled={checkedTarget.length === 0} /> 
                 Image 4-2 does not explicitly show a Left button, but usually transfer lists have it.
                 The layout in 4-2 shows specific Remove X button on right pane items. 
             */}
          </TransferActions>

          {/* Right Pane */}
          <RightPane style={{ background: "white" }}>
            <PaneHeader>
              <span>문서명</span>
            </PaneHeader>
            <div style={{ flex: 1, display: "flex" }}>
              <GridArea>
                <FormAgGrid
                  columnDefs={columnsTarget}
                  rowData={selectedList}
                  onGridReady={(params) => setTargetGridApi(params.api)}
                  idField="docId"
                  rowSelection="multiple"
                  gridOptions={{
                    headerHeight: 34,
                    rowHeight: 34,
                    pagination: false,
                    defaultColDef: { ...defaultColDef },
                  }}
                  enableFilter={false}
                />
              </GridArea>
              {/* Right Side Buttons (Up/Down/Remove) */}
              <div
                style={{
                  width: 40,
                  borderLeft: "1px solid #eee",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  paddingTop: 10,
                  gap: 5,
                  background: "#fafafa",
                }}
              >
                <FormButton
                  type="text"
                  size="small"
                  icon={<UpOutlined />}
                  onClick={moveUp}
                  style={{ background: "#fff" }}
                />
                <FormButton
                  type="text"
                  size="small"
                  icon={<DownOutlined />}
                  onClick={moveDown}
                  style={{ background: "#fff" }}
                />
                <div style={{ flex: 1 }} />
                <FormButton
                  type="text"
                  size="small"
                  danger
                  icon={<CloseOutlined />}
                  onClick={handleMoveLeft}
                  disabled={disableRemove}
                  style={{ display: disableRemove ? "none" : "flex" }}
                />
              </div>
            </div>
          </RightPane>
        </ModalBody>
      </div >
      {/* Document Viewer Modal */}
      {isViewModalOpen && viewDocData && (
        <Modal
          open={isViewModalOpen}
          onCancel={() => setIsViewModalOpen(false)}
          width={1000}
          footer={null}
          destroyOnClose
          centered
          className="modal-layout"
        >
          <ApprovalDetailViewer
            docData={viewDocData}
            mode="view"
            hideSidebar={true}
          />
        </Modal>
      )}
    </Modal >
  );
};
