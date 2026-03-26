import React, { useMemo, useState, useEffect, useCallback } from "react";
import { Dropdown, Modal, message } from "antd";
import type { MenuProps } from "antd";
import type { DataNode, TreeProps } from "antd/es/tree";
import { FormTree } from "@components/ui/form";
import { useTranslation } from "react-i18next";
import { useFormLayoutMngStore } from "@app/store/appr/useFormLayoutMngStore";
import { AppMcfCodeTreeDto } from "@app/types/mcfCode";
import { mcfCodeApi } from "@app/apis/mcfCode.api";
import { ExclamationCircleOutlined } from "@ant-design/icons";

const FormLayoutTree: React.FC = () => {
    const { t } = useTranslation();
    const {
        treeData,
        fetchTreeData,
        selectedNode,
        setSelectedNode,
        deleteNode,
    } = useFormLayoutMngStore();

    const [contextMenuVisible, setContextMenuVisible] = useState(false);
    const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
    const [contextMenuMcfCode, setContextMenuMcfCode] = useState<string>("");

    useEffect(() => {
        fetchTreeData();
    }, [fetchTreeData]);

    useEffect(() => {
        if (!contextMenuVisible) return;
        const handleClickOutside = () => setContextMenuVisible(false);
        const timeoutId = setTimeout(() => {
            document.addEventListener("click", handleClickOutside);
        }, 0);
        return () => {
            clearTimeout(timeoutId);
            document.removeEventListener("click", handleClickOutside);
        };
    }, [contextMenuVisible]);

    const treeNodes = useMemo<DataNode[]>(() => {
        const buildTree = (data: AppMcfCodeTreeDto[]): DataNode[] => {
            return data.map((item) => ({
                key: item.key,
                title: item.title,
                mcfData: item.data,
                isLeaf: !item.children || item.children.length === 0,
                children: item.children && item.children.length > 0 ? buildTree(item.children) : undefined,
            } as any));
        };

        // Recursively find InterFaceCode node (Code '00000074' or Name 'InterFaceCode') to use as the virtual root
        const findDeep = (data: AppMcfCodeTreeDto[], targetKey: string): AppMcfCodeTreeDto | undefined => {
            for (const item of data) {
                if (item.key === targetKey || item.title === "InterFaceCode" || (item.data && item.data.mcfCodeName === "InterFaceCode")) {
                    return item;
                }
                if (item.children && item.children.length > 0) {
                    const foundDeep = findDeep(item.children, targetKey);
                    if (foundDeep) return foundDeep;
                }
            }
            return undefined;
        };

        let rootData = treeData;
        const interfaceCodeNode = findDeep(treeData, "00000074");

        if (interfaceCodeNode && interfaceCodeNode.children) {
            rootData = interfaceCodeNode.children;
        }

        return buildTree(rootData);
    }, [treeData]);

    // Select the first node by default on initial load
    useEffect(() => {
        if (!selectedNode && treeNodes && treeNodes.length > 0) {
            setSelectedNode((treeNodes[0] as any).mcfData);
        }
    }, [treeNodes, selectedNode, setSelectedNode]);

    const selectedKeys = useMemo(() => {
        return selectedNode?.mcfCode ? [selectedNode.mcfCode] : [];
    }, [selectedNode]);

    const findNodeData = useCallback((key: string, data: AppMcfCodeTreeDto[]): AppMcfCodeTreeDto | null => {
        for (const item of data) {
            if (item.key === key) return item;
            if (item.children) {
                const found = findNodeData(key, item.children);
                if (found) return found;
            }
        }
        return null;
    }, []);

    const handleSelect = (selectedKeys: React.Key[], info: any) => {
        if (selectedKeys.length > 0) {
            const nodeData = info.node.mcfData;
            setSelectedNode(nodeData);
        } else {
            setSelectedNode(null);
        }
    };

    const contextMenuItems: MenuProps["items"] = useMemo(() => {
        const findInterfaceNode = (data: AppMcfCodeTreeDto[]): AppMcfCodeTreeDto | undefined => {
            for (const item of data) {
                if (item.key === "00000074" || item.title === "InterFaceCode" || item.data?.mcfCodeName === "InterFaceCode") {
                    return item;
                }
                if (item.children && item.children.length > 0) {
                    const found = findInterfaceNode(item.children);
                    if (found) return found;
                }
            }
            return undefined;
        };

        const interfaceNode = findInterfaceNode(treeData);
        const currentDtoNode = findNodeData(contextMenuMcfCode, treeData);
        
        // Determine if this is a top-level node in the displayed tree
        let isTopLevelInView = false;
        if (interfaceNode) {
            // Top level nodes are immediate children of InterFaceCode
            isTopLevelInView = interfaceNode.children?.some(child => child.key === contextMenuMcfCode) || false;
            
            // Fallback: Check parentKey or mcfParentCode
            if (!isTopLevelInView && currentDtoNode) {
                isTopLevelInView = currentDtoNode.parentKey === interfaceNode.key || 
                                   currentDtoNode.data?.mcfParentCode === interfaceNode.key;
            }
        } else {
            // If InterFaceCode is not found, any root node is top-level
            isTopLevelInView = treeData.some(node => node.key === contextMenuMcfCode);
        }

        const items: MenuProps["items"] = [
            {
                key: "addSameLevel",
                label: t("동일 레벨 하위 추가"),
                onClick: () => {
                    setContextMenuVisible(false);
                    const currentDto = findNodeData(contextMenuMcfCode, treeData);
                    setSelectedNode({
                        mcfCode: "",
                        rowStatus: "C",
                        mcfParentCode: currentDto?.parentKey || "LAYOUT",
                        mcfCodeName: "New Code",
                        mcfCodeId: "",
                        mcfUsecode: "Y",
                        mcfCodeSort: 1,
                        mcfExec: "",
                    });
                },
            },
            {
                key: "addSubLevel",
                label: t("자식 레벨 하위 추가"),
                onClick: () => {
                    setContextMenuVisible(false);
                    setSelectedNode({
                        mcfCode: "",
                        rowStatus: "C",
                        mcfParentCode: contextMenuMcfCode,
                        mcfCodeName: "New Code",
                        mcfCodeId: "",
                        mcfUsecode: "Y",
                        mcfCodeSort: 1,
                        mcfExec: "",
                    });
                },
            },
            {
                key: "delete",
                label: t("삭제"),
                danger: true,
                onClick: () => {
                    setContextMenuVisible(false);
                    Modal.confirm({
                        title: t("삭제하시겠습니까?"),
                        icon: <ExclamationCircleOutlined />,
                        content: t("해당 양식 코드와 모든 하위 항목이 삭제됩니다. 계속하시겠습니까?"),
                        onOk: () => {
                            deleteNode(contextMenuMcfCode).catch(() => {
                                // error handled in store
                            });
                        },
                    });
                },
            },
        ];

        // Only add 'Mobile Layout Creation' for top-level nodes in the displayed tree
        if (isTopLevelInView && currentDtoNode?.data) {
            items.push(
                { type: "divider" },
                {
                    key: "createMobileLayout",
                    label: t("모바일 레이아웃 생성"),
                    onClick: async () => {
                    setContextMenuVisible(false);
                    const currentDtoNode = findNodeData(contextMenuMcfCode, treeData);
                    if (currentDtoNode && currentDtoNode.data) {
                        try {
                            message.loading({ content: t("모바일 레이아웃 복제 중..."), key: "cloneMobile" });
                            const response = await mcfCodeApi.cloneMobile(contextMenuMcfCode);
                            if (response.success) {
                                message.success({ content: t("하위 항목을 포함한 모바일 레이아웃 복제가 완료되었습니다."), key: "cloneMobile" });
                                await fetchTreeData();
                            }
                        } catch (error) {
                            message.error({ content: t("복제 중 오류가 발생했습니다."), key: "cloneMobile" });
                        }
                    }
                },
            });
        }

        return items;
    }, [t, contextMenuMcfCode, treeData, setSelectedNode, deleteNode, findNodeData, fetchTreeData]); // Added fetchTreeData to dependencies

    const handleRightClick: NonNullable<React.ComponentProps<typeof FormTree>["onRightClick"]> = (info) => {
        const key = String(info.node.key);
        setContextMenuMcfCode(key);

        const event = info.event as React.MouseEvent;
        setContextMenuPosition({
            x: event.clientX,
            y: event.clientY,
        });

        // Select the node on right click
        if (info.node && (info.node as any).mcfData) {
            setSelectedNode((info.node as any).mcfData);
        }
        setContextMenuVisible(true);
    };

    return (
        <>
            <Dropdown
                menu={{ items: contextMenuItems }}
                open={contextMenuVisible}
                onOpenChange={(visible) => setContextMenuVisible(visible)}
                trigger={[]}
                overlayStyle={{
                    position: "fixed",
                    left: contextMenuPosition.x,
                    top: contextMenuPosition.y,
                }}
            >
                <div style={{ height: 0, width: 0 }} />
            </Dropdown>

            <FormTree
                name="formLayoutTree"
                treeData={treeNodes as any}
                selectedKeys={selectedKeys}
                onSelect={handleSelect}
                onRightClick={handleRightClick}
                showLine
                defaultExpandAll={false}
            />
        </>
    );
};

export default FormLayoutTree;
