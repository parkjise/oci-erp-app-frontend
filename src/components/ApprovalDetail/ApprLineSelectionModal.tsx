import React, { useState, useEffect, useMemo } from "react";
import {
  Modal,
  Button,
  Tree,
  Input,
  Space,
  message,
  Radio,
  Select,
  Tabs,
} from "antd";
import {
  RightOutlined,
  SearchOutlined,
  CloseOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  StarOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons";
import type { DataNode } from "antd/es/tree";
import { FormAgGrid } from "@/components/ui/form";
import {
  AppApproverDto,
  AppApprovalLineDto,
  AppApprovalLineUserDto,
} from "@app/types/approval";
import { getDeptTreeListApi, DeptTreeDto } from "@/apis/system/org/deptApi";
import { getAllUsersApi, UserDto } from "@/apis/system/user/userApi";
import { getCodeListApi, CodeDto } from "@/apis/system/code/codeApi";
import { approvalLineApi } from "@app/apis/approval.api";
import type { ColDef, ValueFormatterParams } from "ag-grid-community";
import {
  StyledModal,
  ModalBody,
  LeftPanel,
  CenterPanel,
  RightPanel,
  SectionHeader,
  TreeContainer,
  GridContainer,
  FooterButtonContainer,
  TabExtraContent,
} from "./ApprLineSelectionModal.styles";
import { FormButton, FormInput } from "@components/ui/form";
import useApprovalStore from "@app/store/useApprovalStore";

interface IProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (approvers: AppApproverDto[], referees: any[]) => void;
  initialApprovers?: AppApproverDto[];
  initialReferees?: any[];
  fixedApprovers?: AppApproverDto[]; // Items that cannot be removed/moved
}

export const ApprLineSelectionModal: React.FC<IProps> = ({
  open,
  onClose,
  onConfirm,
  initialApprovers = [],
  initialReferees = [],
  fixedApprovers = [],
}) => {
  // Store
  const { positionOptions, approvalTypeOptions, fetchCommonCodes } = useApprovalStore();

  // Mode: 'ORG' (Organization) or 'FAV' (Favorites)
  const [viewMode, setViewMode] = useState<"ORG" | "FAV">("ORG");

  // Data States
  const [deptTree, setDeptTree] = useState<DataNode[]>([]);
  const [favLines, setFavLines] = useState<AppApprovalLineDto[]>([]);
  const [sourceUsers, setSourceUsers] = useState<any[]>([]); // Users in Bottom Left
  const [selectedApprovers, setSelectedApprovers] = useState<(AppApproverDto & { isFixed?: boolean })[]>(
    [],
  ); // Right Panel

  // Selection States
  const [selectedDeptKey, setSelectedDeptKey] = useState<React.Key[]>([]);
  const [selectedFavId, setSelectedFavId] = useState<number | null>(null);

  // Grid Apis
  const [sourceGridApi, setSourceGridApi] = useState<any>(null);
  const [targetGridApi, setTargetGridApi] = useState<any>(null);
  const [favListGridApi, setFavListGridApi] = useState<any>(null);

  // Search States
  const [deptSearchTerm, setDeptSearchTerm] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);

  // --------------------------------------------------------------------------------
  // Initialization
  // --------------------------------------------------------------------------------
  useEffect(() => {
    if (open) {
      if (positionOptions.length === 0 || approvalTypeOptions.length === 0) {
        fetchCommonCodes();
      }
      loadDeptTree();
      loadFavLines();
      setSourceUsers([]);
      setSelectedDeptKey([]); // Reset selected department

      // Fixed IDs
      const fixedIds = new Set((fixedApprovers || []).map(a => a.approverId || a.approverGuid));

      // Initialize with passed props (Filter out empty entries)
      const initApprovers = (initialApprovers || [])
        .filter((a) => (a.approverId || a.approverGuid) && a.approverName)
        .map((a) => ({
          ...a,
          approverId: a.approverId || a.approverGuid, // Ensure Grid ID
          isFixed: fixedIds.has(a.approverId || a.approverGuid),
        }));
      const initReferees = (initialReferees || [])
        .filter(
          (r) =>
            (r.receiverId || r.approverId) &&
            (r.receiverName || r.approverName),
        )
        .map((r) => ({
          approverId: r.receiverId || r.approverId,
          approverName: r.receiverName || r.approverName,
          approverDeptName: r.receiverDeptName || r.approverDeptName,
          approverPosition: r.receiverPosition || r.approverPosition,
          approverGuid: r.receiverId || r.approverId,
          approvalTypeCode: "1", // Reference Code '1'
          approvalGbCode: "02", // Reference
          approverOrder: r.approverOrder || 999,
          isFixed: fixedIds.has(r.receiverId || r.approverId), // Referees can also be fixed
        }));

      // Re-calc orders if needed, or just combine
      const combined = [...initApprovers, ...initReferees];
      combined.sort(
        (a, b) => (a.approverOrder || 999) - (b.approverOrder || 999),
      );
      setSelectedApprovers(combined);

      setViewMode("ORG");
    }
  }, [open]);

  // Removed local loadCommonCodes

  const getLevelKeys = (
    nodes: DataNode[],
    currentLevel: number,
    maxLevel: number,
  ): React.Key[] => {
    let keys: React.Key[] = [];
    nodes.forEach((node) => {
      if (currentLevel < maxLevel) {
        keys.push(node.key);
        if (node.children) {
          keys = [
            ...keys,
            ...getLevelKeys(node.children, currentLevel + 1, maxLevel),
          ];
        }
      }
    });
    return keys;
  };

  const loadDeptTree = async () => {
    try {
      const res = await getDeptTreeListApi({ officeId: "OSE" });
      if (res.data) {
        const tree = buildTree(res.data);
        setDeptTree(tree);
        setExpandedKeys(getLevelKeys(tree, 1, 2));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadFavLines = async () => {
    try {
      const res = await approvalLineApi.getMyLines();
      if (res.data) setFavLines(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const buildTree = (list: DeptTreeDto[]): DataNode[] => {
    const map = new Map<string, DataNode & { children: DataNode[] }>();
    const roots: DataNode[] = [];
    list.forEach((item) => {
      map.set(item.deptCde!, {
        key: item.deptCde!,
        title: item.deptNme,
        children: [],
      });
    });
    list.forEach((item) => {
      const node = map.get(item.deptCde!);
      if (item.parentDeptCode && map.has(item.parentDeptCode)) {
        map.get(item.parentDeptCode)!.children.push(node!);
      } else {
        if (!roots.includes(node!)) roots.push(node!);
      }
    });
    return roots;
  };

  // Filtered Tree Data
  const filteredTreeData = useMemo(() => {
    if (!deptSearchTerm) return deptTree;
    const filter = (nodes: DataNode[]): DataNode[] => {
      return nodes.reduce((acc: DataNode[], node) => {
        const match = (node.title as string)
          .toLowerCase()
          .includes(deptSearchTerm.toLowerCase());
        const children = node.children ? filter(node.children) : [];
        if (match || children.length > 0) {
          acc.push({ ...node, children });
        }
        return acc;
      }, []);
    };
    return filter(deptTree);
  }, [deptTree, deptSearchTerm]);

  // Save/Edit Favorite Modal
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [editName, setEditName] = useState("");

  // --------------------------------------------------------------------------------
  // Logic: Left Panel Interactions
  // --------------------------------------------------------------------------------

  // ORG Mode: Select Dept
  const onSelectDept = (keys: React.Key[]) => {
    setSelectedDeptKey(keys);
    if (keys.length > 0) {
      fetchDeptUsers(keys[0] as string);
    }
  };

  const fetchDeptUsers = async (deptCode: string, nameSearch?: string) => {
    try {
      const params: any = { useYn: "Y" };
      if (deptCode && deptCode !== "ROOT") params.department = deptCode;
      if (nameSearch) params.empName = nameSearch;

      const res = await getAllUsersApi(params);
      if (res.data) setSourceUsers(res.data);
      else setSourceUsers([]);
    } catch (e) {
      console.error(e);
    }
  };

  // FAV Mode: Select Line
  const onSelectFavLine = async (line: AppApprovalLineDto) => {
    setSelectedFavId(line.lineId!);
    setEditName(line.lineName || "");
    try {
      const res = await approvalLineApi.getLineDetail(line.lineId!);
      if (res.data && res.data.approvers) {
        const previewUsers = res.data.approvers.map((a) => ({
          ...a,
          empCode: a.approverGuid,
          empName: a.approverName,
          deptName: a.approverDeptName,
          approverDeptCode: a.approverDeptCode, // Include deptCode
          pstnName: a.approverPosition,
          _originalType: a.approvalTypeCode,
        }));
        setSourceUsers(previewUsers);
      }
    } catch (e) {
      message.error("결재선 상세 조회 실패");
    }
  };

  // --------------------------------------------------------------------------------
  // Logic: Add / Remove / Reorder
  // --------------------------------------------------------------------------------

  const handleAdd = () => {
    const selectedRows = sourceGridApi?.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) return;

    const defaultType = "2"; // User requested default to '2' (General/결재)

    // Filter existing approval / agreement users to check limit (Exclude Reference '1' and Notification 'NOT')
    const currentApprovers = selectedApprovers.filter(
      (a) => a.approvalTypeCode !== "1" && a.approvalTypeCode !== "NOT",
    );

    let usersToAdd: any[] = [];

    if (viewMode === "FAV") {
      usersToAdd = selectedRows.map((u: any, idx: number) => ({
        approverId: u.empCode,
        approverName: u.empName,
        approverDeptName: u.deptName,
        approverDeptCode: u.approverDeptCode, // Map DeptCode
        approverPosition: u.approverPosition || u.pstnName || "", // Use saved position or name
        approvalTypeCode: u._originalType || defaultType,
        approvalGbCode: "I",
        approverOrder: 0, // Will be set later
      }));
    } else {
      selectedRows.forEach((u: any) => {
        if (!selectedApprovers.find((a) => a.approverId === u.empCode)) {
          usersToAdd.push({
            approverId: u.empCode,
            approverGuid: u.empCode, // Set GUID from empCode
            approverName: u.empName,
            approverDeptCode: u.deptCode, // Map DeptCode from UserDto
            approverDeptName: u.deptName,
            approverPosition: u.pstnCode || u.pstnName || "", // Prefer Code
            approvalTypeCode: defaultType,
            approvalGbCode: "I",
            approverOrder: 0,
          });
        }
      });
    }

    // Check Limit for Approvers (Excluding Reference/Notification)
    const approversToAdd = usersToAdd.filter(
      (u) => u.approvalTypeCode !== "1" && u.approvalTypeCode !== "NOT",
    ).length;
    if (currentApprovers.length + approversToAdd > 8) {
      message.warning("결재/합의 라인은 최대 8명까지만 지정 가능합니다.");
      return;
    }

    const newList = [...selectedApprovers, ...usersToAdd];
    newList.forEach((a, i) => (a.approverOrder = i + 1));
    setSelectedApprovers(newList);
  };

  const handleRemove = () => {
    const selected = targetGridApi?.getSelectedRows();
    if (!selected || selected.length === 0) return;

    // Check fixed
    const hasFixed = selected.some((s: any) => s.isFixed);
    if (hasFixed) {
      message.warning("삭제할 수 없는 항목이 포함되어 있습니다.");
      const removable = selected.filter((s: any) => !s.isFixed);
      if (removable.length === 0) return;

      // If some are removable, proceed with removable only
      const removingIds = removable.map((r: any) => r.approverId);
      const remaining = selectedApprovers.filter(
        (a) => !removingIds.includes(a.approverId),
      );
      const reordered = remaining.map((a, i) => ({ ...a, approverOrder: i + 1 }));
      setSelectedApprovers(reordered);
    } else {
      const removingIds = selected.map((r: any) => r.approverId);
      const remaining = selectedApprovers.filter(
        (a) => !removingIds.includes(a.approverId),
      );
      const reordered = remaining.map((a, i) => ({ ...a, approverOrder: i + 1 }));
      setSelectedApprovers(reordered);
    }
  };

  const handleMove = (dir: "up" | "down") => {
    const selected = targetGridApi?.getSelectedRows();
    if (!selected || selected.length !== 1) return;

    if (selected[0].isFixed) {
      message.warning("해당 항목은 이동할 수 없습니다.");
      return;
    }

    const idx = selectedApprovers.findIndex(
      (a) => a.approverId === selected[0].approverId,
    );
    if (idx === -1) return;

    const next = [...selectedApprovers];
    if (dir === "up" && idx > 0) {
      if (next[idx - 1].isFixed) {
        message.warning("고정된 항목 위로 이동할 수 없습니다.");
        return;
      }
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    } else if (dir === "down" && idx < next.length - 1) {
      // Allow moving down generally, but next item might be fixed? Unlikely if fixed are at top.
      // But if fixed items are mixed (shouldn't happen), prevent swapping with fixed.
      if (next[idx + 1].isFixed) {
        message.warning("고정된 항목 아래로 이동할 수 없습니다."); // Weird case but safe
        return;
      }
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    }
    next.forEach((a, i) => (a.approverOrder = i + 1));
    setSelectedApprovers(next);
  };

  // --------------------------------------------------------------------------------
  // Logic: Favorite Management
  // --------------------------------------------------------------------------------
  const handleSaveFav = async () => {
    if (!saveName) {
      message.warning("결재선명을 입력하세요");
      return;
    }
    if (selectedApprovers.length === 0) {
      message.warning("결재선을 지정하세요");
      return;
    }

    try {
      const dto: AppApprovalLineDto = {
        lineName: saveName,
        rowStatus: "C",
        approvers: selectedApprovers.map((a, i) => ({
          approverGuid: a.approverId,
          approverName: a.approverName,
          approverDeptName: a.approverDeptName,
          approverDeptCode: a.approverDeptCode, // Save DeptCode
          approverPosition: a.approverPosition,
          approvalTypeCode: a.approvalTypeCode,
          approverOrder: i + 1,
          targetType: "U",
        })),
      };
      await approvalLineApi.saveLine(dto);
      message.success("저장되었습니다.");
      setIsSaveModalOpen(false);
      setSaveName("");
      loadFavLines();
    } catch (e) {
      message.error("저장 실패");
    }
  };

  const handleUpdateFavName = async () => {
    if (!editName) {
      message.warning("결재선명을 입력하세요");
      return;
    }
    if (!selectedFavId) return;

    try {
      await approvalLineApi.renameLine({
        lineId: selectedFavId,
        lineName: editName,
      });
      message.success("수정되었습니다.");
      setIsEditModalOpen(false);
      loadFavLines();
    } catch (e) {
      message.error("수정 실패");
    }
  };

  const handleDeleteFav = async () => {
    const selected = favListGridApi?.getSelectedRows();
    if (!selected || selected.length === 0) return;
    if (!confirm("선택한 즐겨찾기를 삭제하시겠습니까?")) return;

    try {
      await approvalLineApi.saveLine({
        lineId: selected[0].lineId,
        rowStatus: "D",
      });
      message.success("삭제되었습니다.");
      loadFavLines();
      setSourceUsers([]);
    } catch (e) {
      message.error("삭제 실패");
    }
  };

  // --------------------------------------------------------------------------------
  // Confirm Final
  // --------------------------------------------------------------------------------
  const handleConfirmFinal = () => {
    const approvers = selectedApprovers
      .filter((a) => a.approvalTypeCode !== "1")
      .map((a: any) => ({
        ...a,
        approverId: a.approverGuid || a.approverId || a.empCode, // Use GUID/ID/Code instead of undefined
        approverGuid: a.approverGuid || a.approverId || a.empCode, // Ensure GUID
      }));
    const referees = selectedApprovers
      .filter((a) => a.approvalTypeCode === "1")
      .map((a) => ({
        receiverId: a.approverGuid || a.approverId, // Use GUID as Receiver ID
        receiverName: a.approverName,
        receiverDeptCode: a.approverDeptCode, // Fixed: Added Dept Code
        receiverDeptName: a.approverDeptName,
        receiverPosition: a.approverPosition,
        targetType: "U",
        approverOrder: a.approverOrder, // Preserve Order
      }));
    onConfirm(approvers, referees);
  };

  // --------------------------------------------------------------------------------
  // Columns Configuration
  // --------------------------------------------------------------------------------
  // Search Users
  const handleUserSearch = (val: string) => {
    setUserSearch(val);
    if (viewMode === "ORG" && selectedDeptKey.length > 0) {
      fetchDeptUsers(selectedDeptKey[0] as string, val);
    }
  };

  // --------------------------------------------------------------------------------
  // Columns Configuration
  // --------------------------------------------------------------------------------
  const defaultColDef: ColDef = {
    resizable: true,
    sortable: false,
    filter: false,
    suppressHeaderMenuButton: true,
  };

  const favColumns: ColDef[] = [
    { headerName: "결재선명", field: "lineName", flex: 1 },
  ];

  const checkboxColDef: ColDef = {
    headerName: "",
    field: "checkbox",
    width: 40,
    minWidth: 40,
    maxWidth: 40,
    pinned: "left",
    checkboxSelection: true,
    headerCheckboxSelection: true,
    resizable: false,
    suppressSizeToFit: true,
    cellStyle: { display: "flex", justifyContent: "center", padding: 0 },
  };

  const sourceColumns_ORG: ColDef[] = [
    checkboxColDef,
    {
      headerName: "성명",
      field: "empName",
      width: 90,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "직위",
      field: "pstnName",
      width: 80,
      valueFormatter: (p: ValueFormatterParams) => getPositionName(p.value),
      cellStyle: { textAlign: "center" },
    },
    { headerName: "부서", field: "deptName", flex: 1 },
  ];

  const getTypeName = (code: string) => {
    const found = approvalTypeOptions.find((t) => t.value === code);
    return (found ? found.label : code) || "";
  };

  const getPositionName = (code: string) => {
    const found = positionOptions.find((p) => p.value === code);
    return found ? found.label : code;
  };

  const sourceColumns_FAV: ColDef[] = [
    checkboxColDef,
    {
      headerName: "성명",
      field: "empName",
      width: 90,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "직위",
      field: "pstnName",
      width: 80,
      valueFormatter: (p: ValueFormatterParams) => getPositionName(p.value),
      cellStyle: { textAlign: "center" },
    },
    { headerName: "부서", field: "deptName", flex: 1 },
    {
      headerName: "유형",
      field: "approvalTypeCode",
      width: 60,
      valueFormatter: (p: ValueFormatterParams) => getTypeName(p.value),
      cellStyle: { textAlign: "center" },
    },
  ];

  const targetColumns: ColDef[] = [
    checkboxColDef,
    {
      headerName: "성명",
      field: "approverName",
      width: 90,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: "직위",
      field: "approverPosition",
      width: 80,
      valueFormatter: (p: ValueFormatterParams) => getPositionName(p.value),
      cellStyle: { textAlign: "center" },
    },
    { headerName: "부서", field: "approverDeptName", flex: 1 },
    {
      headerName: "유형",
      field: "approvalTypeCode",
      width: 100,
      editable: true,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: approvalTypeOptions.map((t) => t.value),
      },
      valueFormatter: (p: ValueFormatterParams) => getTypeName(p.value),
      cellStyle: {
        textAlign: "center",
        backgroundColor: "#fffbe6",
        cursor: "pointer",
      },
    },
  ];

  return (
    <StyledModal
      title="결재선 지정"
      open={open}
      onCancel={onClose}
      width={1200}
      className="modal-layout"
      centered
      footer={
        <FooterButtonContainer>
          <FormButton onClick={onClose}>취소</FormButton>
          <FormButton className="navy" onClick={handleConfirmFinal}>
            확인
          </FormButton>
        </FooterButtonContainer>
      }
    >
      <ModalBody>
        {/* Left Panel */}
        <LeftPanel>
          <Tabs
            activeKey={viewMode}
            onChange={(k) => {
              setViewMode(k as any);
              setSourceUsers([]);
            }}
            size="small"
            tabBarExtraContent={
              <TabExtraContent>
                {viewMode === "ORG" ? (
                  <FormInput
                    name=""
                    placeholder="부서 검색"
                    size="small"
                    prefix={<SearchOutlined />}
                    value={deptSearchTerm}
                    onChange={(e) => setDeptSearchTerm(e.target.value)}
                    style={{ width: 150 }}
                  />
                ) : (
                  <Space>
                    <FormButton
                      size="small"
                      disabled={!selectedFavId}
                      onClick={() => setIsEditModalOpen(true)}
                    >
                      결재선명 변경
                    </FormButton>
                    <FormButton size="small" onClick={handleDeleteFav}>
                      삭제
                    </FormButton>
                  </Space>
                )}
              </TabExtraContent>
            }
            items={[
              { key: "ORG", label: "조직도" },
              { key: "FAV", label: "즐겨찾기" },
            ]}
          />

          {/* Spacer removed since buttons are moved to tabBarExtraContent */}

          <TreeContainer>
            {viewMode === "ORG" ? (
              <Tree
                treeData={filteredTreeData}
                onSelect={onSelectDept}
                selectedKeys={selectedDeptKey}
                expandedKeys={expandedKeys}
                onExpand={setExpandedKeys}
                showIcon
                blockNode
              // defaultExpandAll removed
              />
            ) : (
              <FormAgGrid
                columnDefs={favColumns}
                rowData={favLines}
                onGridReady={(params) => setFavListGridApi(params.api)}
                idField="lineId"
                rowSelection="single"
                onRowClicked={(e) => onSelectFavLine(e.data)}
                gridOptions={{
                  headerHeight: 0,
                  pagination: false,
                  defaultColDef: { ...defaultColDef },
                }}
                enableFilter={false}
              />
            )}
          </TreeContainer>

          <SectionHeader>
            <span className="title">
              {viewMode === "ORG" ? "부서원 목록" : "즐겨찾기 결재선"}
            </span>
            {viewMode === "ORG" && (
              <FormInput
                name=""
                placeholder="이름 검색"
                size="small"
                style={{ width: 150 }}
                prefix={<SearchOutlined />}
                onChange={(e) => handleUserSearch(e.target.value)}
              />
            )}
          </SectionHeader>

          <GridContainer>
            <FormAgGrid
              columnDefs={
                viewMode === "ORG" ? sourceColumns_ORG : sourceColumns_FAV
              }
              rowData={sourceUsers}
              rowSelection="multiple"
              onGridReady={(params) => setSourceGridApi(params.api)}
              idField="empCode"
              gridOptions={{
                pagination: false,
                defaultColDef: { ...defaultColDef },
              }}
              enableFilter={false}
            />
          </GridContainer>
        </LeftPanel>

        {/* Center Actions */}
        <CenterPanel>
          <FormButton icon={<RightOutlined />} onClick={handleAdd} />
        </CenterPanel>

        {/* Right Panel */}
        <RightPanel>
          <SectionHeader>
            <span className="title">결재선 목록</span>
            <FormButton size="small" onClick={() => setIsSaveModalOpen(true)}>
              결재선 저장
            </FormButton>
          </SectionHeader>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: 5,
            }}
          >
            <Space size={5}>
              <FormButton
                size="small"
                icon={<ArrowUpOutlined />}
                onClick={() => handleMove("up")}
              />
              <FormButton
                size="small"
                icon={<ArrowDownOutlined />}
                onClick={() => handleMove("down")}
              />
              <FormButton
                size="small"
                icon={<CloseOutlined />}
                onClick={handleRemove}
              />
            </Space>
          </div>
          <GridContainer>
            <FormAgGrid
              columnDefs={targetColumns}
              rowData={selectedApprovers}
              rowSelection="multiple"
              onGridReady={(params) => setTargetGridApi(params.api)}
              idField="approverId"
              gridOptions={{
                pagination: false,
                defaultColDef: { ...defaultColDef },
                singleClickEdit: true,
                getRowStyle: (params) => {
                  if (params.data.isFixed) {
                    return { background: '#f5f5f5', color: '#888' };
                  }
                  return undefined;
                }
              }}
              enableFilter={false}
            />
          </GridContainer>
        </RightPanel>
      </ModalBody>

      {/* Save Modal */}
      <Modal
        title="결재선 저장"
        open={isSaveModalOpen}
        onCancel={() => setIsSaveModalOpen(false)}
        onOk={handleSaveFav}
        width={300}
      >
        <div style={{ marginBottom: 10 }}>
          지정된 결재선을 즐겨찾기로 저장합니다.
        </div>
        <FormInput
          name=""
          placeholder="결재선 명칭"
          value={saveName}
          onChange={(e) => setSaveName(e.target.value)}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        title="결재선명 변경"
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        onOk={handleUpdateFavName}
        width={300}
      >
        <div style={{ marginBottom: 10 }}>
          즐겨찾기 결재선 명칭을 수정합니다.
        </div>
        <FormInput
          name=""
          placeholder="결재선 명칭"
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
        />
      </Modal>
    </StyledModal>
  );
};
