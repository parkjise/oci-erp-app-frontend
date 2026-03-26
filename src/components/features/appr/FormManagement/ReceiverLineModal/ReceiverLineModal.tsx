import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Modal, Button, Tree, Input, Space, message, Checkbox } from "antd";
import {
  RightOutlined,
  SearchOutlined,
  CloseOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from "@ant-design/icons";
import { FormAgGrid } from "@/components/ui/form";
import { useTranslation } from "react-i18next";
import { getAllUsersApi, type UserDto } from "@/apis/system/user/userApi";
import {
  getDeptTreeListApi,
  type DeptTreeDto,
} from "@/apis/system/org/deptApi";
import {
  selectAppFormDetail,
  selectAppFormReceiverList,
  type AppFormReceiverDto,
} from "@app/apis/appr/FormManagement";
import type { ColDef } from "ag-grid-community";
import {
  StyledModal,
  ModalBody,
  LeftPanel,
  RightPanel,
  SectionHeader,
  TreeContainer,
  GridContainer,
  ActionButtonContainer,
  FooterButtonContainer,
} from "./ReceiverLineModal.styles";

interface ReceiverLineModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (receivers: AppFormReceiverDto[]) => void;
  initialReceivers?: AppFormReceiverDto[];
  appFormId?: string;
}

const ReceiverLineModal: React.FC<ReceiverLineModalProps> = ({
  open,
  onClose,
  onSave,
  initialReceivers = [],
  appFormId,
}) => {
  const { t } = useTranslation();

  // States
  const [treeData, setTreeData] = useState<any[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>("");
  const [sourceUsers, setSourceUsers] = useState<UserDto[]>([]);
  const [selectedReceivers, setSelectedReceivers] = useState<
    AppFormReceiverDto[]
  >([]);
  const [searchText, setSearchText] = useState("");
  const [treeSearchText, setTreeSearchText] = useState("");

  // Grids
  const [sourceGridApi, setSourceGridApi] = useState<any>(null);
  const [targetGridApi, setTargetGridApi] = useState<any>(null);

  // Initialize
  useEffect(() => {
    if (open) {
      fetchDeptTree();
      setSourceUsers([]);
      setSearchText("");

      // Fetch initial receivers from DB if appFormId exists and is not new
      if (appFormId && !appFormId.toString().startsWith("NEW_")) {
        fetchInitialReceivers(Number(appFormId));
      } else {
        setSelectedReceivers(initialReceivers);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const fetchInitialReceivers = async (formId: number) => {
    try {
      const data = await selectAppFormReceiverList(formId);
      if (data) {
        const mapped = data.map((item: any) => ({
          ...item,
          // Ensure names are displayed
          receiverPositionName:
            item.receiverPositionName || item.receiverPosition,
        }));
        setSelectedReceivers(mapped);
      }
    } catch (error) {
      console.error("Failed to fetch receivers", error);
      message.error(t("수신자 목록 조회 실패"));
    }
  };

  // Fetch Dept Tree
  const fetchDeptTree = async () => {
    try {
      const response = await getDeptTreeListApi({ officeId: "OSE" });
      if (response.success && response.data) {
        const tree = buildTree(response.data);
        setTreeData(tree);
        // Expand only ROOT
        if (tree.length > 0) {
          setExpandedKeys([tree[0].key]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch dept tree", error);
    }
  };

  const buildTree = (data: DeptTreeDto[]) => {
    const map: any = {};
    const tree: any[] = [];

    // 1. Create Nodes (Dedupe by deptCde)
    data.forEach((item) => {
      if (item.deptCde && !map[item.deptCde]) {
        map[item.deptCde] = {
          title: item.deptNme,
          key: item.deptCde,
          children: [],
        };
      }
    });

    // 2. Link Nodes
    data.forEach((item) => {
      if (!item.deptCde) return;
      const node = map[item.deptCde];

      // Prevent self-referencing
      if (
        item.parentDeptCode &&
        item.parentDeptCode !== item.deptCde &&
        map[item.parentDeptCode]
      ) {
        // Check if node is already a child (prevent duplicate linking)
        const parent = map[item.parentDeptCode];
        if (!parent.children.includes(node)) {
          parent.children.push(node);
        }
      } else {
        // Root logic: if no parent or parent not found, add to tree root
        // But verify it's not already in tree
        if (!tree.includes(node)) {
          tree.push(node);
        }
      }
    });
    return tree;
  };

  const onExpand = (newExpandedKeys: React.Key[]) => {
    setExpandedKeys(newExpandedKeys);
  };

  // Dept Search
  const handleDeptSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setTreeSearchText(value);

    if (!value) {
      setExpandedKeys([]);
      return;
    }

    const matchedKeys: React.Key[] = [];
    const loop = (data: any[]) => {
      data.forEach((item) => {
        if (item.title && (item.title as string).indexOf(value) > -1) {
          matchedKeys.push(item.key);
        }
        if (item.children) {
          loop(item.children);
        }
      });
    };
    loop(treeData);

    // Also find parents to expand to showing nodes
    // Simplified: just expand matched nodes. For better UX, we should find parents.
    // Given complexity, let's expand all if search matches or at least matched keys.
    setExpandedKeys(matchedKeys);
  };

  const handleSelectDept = (selectedKeys: any[]) => {
    if (selectedKeys.length > 0) {
      const deptCode = selectedKeys[0];
      setSelectedDept(deptCode);
      fetchUsers(deptCode, searchText);
    }
  };

  const fetchUsers = async (deptCode: string, name: string) => {
    try {
      const params: any = {
        useYn: "Y",
      };
      if (deptCode && deptCode !== "ROOT") {
        params.department = deptCode;
      }
      if (name) {
        params.empName = name;
      }

      const response = await getAllUsersApi(params);
      if (response.success && Array.isArray(response.data)) {
        setSourceUsers(response.data);
      } else {
        setSourceUsers([]);
      }
    } catch (error) {
      console.error("Failed to fetch users", error);
    }
  };

  const handleNameSearch = (value: string) => {
    setSearchText(value);
    fetchUsers(selectedDept, value);
  };

  const handleAdd = () => {
    const selectedRows = sourceGridApi?.getSelectedRows();
    if (!selectedRows || selectedRows.length === 0) return;

    // Check existing department
    let targetDeptCode: string | null = null;
    let targetDeptName: string | null = null;

    if (selectedReceivers.length > 0) {
      targetDeptCode = selectedReceivers[0].receiverDeptCode || null;
      targetDeptName = selectedReceivers[0].receiverDeptName || null;
    } else {
      // If empty, set target from the first selected user
      if (selectedRows.length > 0) {
        targetDeptCode = selectedRows[0].deptCode || null;
        targetDeptName = selectedRows[0].deptName || null;
      }
    }

    // Filter valid users
    const validUsers: UserDto[] = [];
    let hasInvalid = false;

    selectedRows.forEach((user: UserDto) => {
      // Check if user belongs to target dept
      if (targetDeptCode && user.deptCode !== targetDeptCode) {
        hasInvalid = true;
        return;
      }

      if (!selectedReceivers.find((r) => r.receiverId === user.empCode)) {
        validUsers.push(user);
      }
    });

    if (hasInvalid) {
      message.warning(
        t("동일 부서의 사용자만 추가할 수 있습니다.") +
        (targetDeptName ? ` (${targetDeptName})` : "")
      );
    }

    const newReceivers: AppFormReceiverDto[] = validUsers.map((user) => ({
      receiverId: user.empCode!,
      receiverType: "U",
      receiverName: user.empName!,
      receiverDeptCode: user.deptCode!,
      receiverDeptName: user.deptName!,
      receiverPosition: user.pstnCode || "",
      receiverPositionName: user.pstnName || "",
      sortOrder: selectedReceivers.length + validUsers.indexOf(user) + 1, // temporary order
    }));

    if (newReceivers.length > 0) {
      // Re-calculate all sort orders
      const combined = [...selectedReceivers, ...newReceivers].map((r, i) => ({
        ...r,
        sortOrder: i + 1,
      }));
      setSelectedReceivers(combined);
    }
  };

  const handleRemove = () => {
    const selectedTarget = targetGridApi?.getSelectedRows();
    if (!selectedTarget || selectedTarget.length === 0) return;

    const idsToRemove = selectedTarget.map((r: any) => r.receiverId);
    const remaining = selectedReceivers.filter(
      (r) => !idsToRemove.includes(r.receiverId)
    );

    const reordered = remaining.map((r, index) => ({
      ...r,
      sortOrder: index + 1,
    }));
    setSelectedReceivers(reordered);
  };

  const handleMoveUp = () => {
    const selected = targetGridApi?.getSelectedRows();
    if (!selected || selected.length !== 1) return;

    const item = selected[0];
    const index = selectedReceivers.findIndex(
      (r) => r.receiverId === item.receiverId
    );
    if (index > 0) {
      const newRecs = [...selectedReceivers];
      [newRecs[index - 1], newRecs[index]] = [
        newRecs[index],
        newRecs[index - 1],
      ];
      newRecs.forEach((r, i) => (r.sortOrder = i + 1));
      setSelectedReceivers(newRecs);
    }
  };

  const handleMoveDown = () => {
    const selected = targetGridApi?.getSelectedRows();
    if (!selected || selected.length !== 1) return;

    const item = selected[0];
    const index = selectedReceivers.findIndex(
      (r) => r.receiverId === item.receiverId
    );
    if (index < selectedReceivers.length - 1) {
      const newRecs = [...selectedReceivers];
      [newRecs[index], newRecs[index + 1]] = [
        newRecs[index + 1],
        newRecs[index],
      ];
      newRecs.forEach((r, i) => (r.sortOrder = i + 1));
      setSelectedReceivers(newRecs);
    }
  };

  const sourceColumns: ColDef[] = [
    {
      headerName: "",
      field: "checkbox",
      width: 50,
      minWidth: 50,
      maxWidth: 50,
      resizable: false,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      headerCheckboxSelectionFilteredOnly: true,
      suppressHeaderMenuButton: true,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: t("이름"),
      field: "empName",
      width: 80,
      suppressHeaderMenuButton: true,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: t("직책"),
      field: "pstnName",
      width: 80,
      suppressHeaderMenuButton: true,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: t("부서"),
      field: "deptName",
      flex: 1,
      suppressHeaderMenuButton: true,
    },
  ];

  const targetColumns: ColDef[] = [
    {
      headerName: "",
      field: "checkbox",
      width: 50,
      minWidth: 50,
      maxWidth: 50,
      resizable: false,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      headerCheckboxSelectionFilteredOnly: true,
      suppressHeaderMenuButton: true,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: t("순번"),
      field: "sortOrder",
      width: 60,
      minWidth: 60,
      maxWidth: 60,
      resizable: false,
      suppressHeaderMenuButton: true,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: t("성명"),
      field: "receiverName",
      width: 80,
      suppressHeaderMenuButton: true,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: t("직책"),
      field: "receiverPositionName",
      width: 80,
      suppressHeaderMenuButton: true,
      cellStyle: { textAlign: "center" },
    },
    {
      headerName: t("부서"),
      field: "receiverDeptName",
      flex: 1,
      minWidth: 100,
      suppressHeaderMenuButton: true,
    },
  ];

  return (
    <StyledModal
      title={t("수신결재자 선택")}
      open={open}
      onCancel={onClose}
      onOk={() => onSave(selectedReceivers)}
      width={1000}
      centered
      footer={
        <FooterButtonContainer>
          <Button onClick={onClose}>{t("닫기")}</Button>
          <Button
            type="primary"
            onClick={() => onSave(selectedReceivers)}
            className="save"
          >
            {t("저장")}
          </Button>
        </FooterButtonContainer>
      }
    >
      <ModalBody>
        {/* Left Panel */}
        <LeftPanel>
          <SectionHeader>{t("조직도")}</SectionHeader>
          <Input.Search
            placeholder={t("부서명 검색")}
            value={treeSearchText}
            onChange={handleDeptSearch}
          />
          <TreeContainer>
            <Tree
              treeData={treeData}
              onSelect={handleSelectDept}
              expandedKeys={expandedKeys}
              onExpand={onExpand}
              autoExpandParent={true}
            />
          </TreeContainer>

          <SectionHeader style={{ marginTop: 10 }}>
            {t("사원 목록")}
          </SectionHeader>
          <div style={{ marginBottom: 5 }}>
            <Input.Search
              placeholder={t("이름/사번")}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={handleNameSearch}
            />
          </div>

          <GridContainer>
            <FormAgGrid
              columnDefs={sourceColumns}
              rowData={sourceUsers}
              rowSelection="multiple"
              onGridReady={(params) => setSourceGridApi(params.api)}
              idField="empCode"
              gridOptions={{
                pagination: false,
                suppressContextMenu: true,
              }}
              enableFilter={false}
            />
          </GridContainer>
        </LeftPanel>

        {/* Center Actions */}
        <ActionButtonContainer>
          <Button icon={<RightOutlined />} onClick={handleAdd} />
        </ActionButtonContainer>

        {/* Right Panel */}
        <RightPanel>
          <SectionHeader>{t("수신자 목록")}</SectionHeader>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 5 }}>
            <Button
              icon={<i className="ri-arrow-up-line"></i>}
              size="small"
              onClick={handleMoveUp}
            />
            <Button
              icon={<i className="ri-arrow-down-line"></i>}
              size="small"
              onClick={handleMoveDown}
            />
            <Button
              icon={<i className="ri-close-line"></i>}
              size="small"
              onClick={handleRemove}
            />
          </div>
          <GridContainer>
            <FormAgGrid
              columnDefs={targetColumns}
              rowData={selectedReceivers}
              rowSelection="multiple"
              onGridReady={(params) => setTargetGridApi(params.api)}
              idField="receiverId"
              gridOptions={{
                pagination: false,
                suppressContextMenu: true,
              }}
              enableFilter={false}
            />
          </GridContainer>
        </RightPanel>
      </ModalBody>
    </StyledModal>
  );
};

export default ReceiverLineModal;
