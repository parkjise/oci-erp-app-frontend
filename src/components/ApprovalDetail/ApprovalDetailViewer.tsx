import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import { Layout, Tabs, message, Upload, Table, Modal } from "antd";
import { useTranslation } from "react-i18next";
import { DeleteOutlined } from "@ant-design/icons";
import { RcFile } from "antd/es/upload";
import { AppDocumentDto, AppDocAttachDto } from "@app/types/approval";
import { uploadFile } from "@app/apis/file.api";
import ApprovalStamps from "./ApprovalStamps";
import ApprovalStatusTable from "./ApprovalStatusTable";
import ReceiverApprovalStatus from "./ReceiverApprovalStatus";
import { useAuth } from "@app/hooks/useAuth";
import { isMobile } from "@app/utils/windowUtils";
import FileAttachmentWidget, {
  FileAttachmentWidgetRef,
} from "./FileAttachmentWidget";
import ApprovalReceiverTable from "./ApprovalReceiverTable";
import { RelatedDocSelectionModal } from "./RelatedDocSelectionModal";
import { FormButton } from "@components/ui/form";
import {
  SidebarContent,
  RightSidebar,
  HtmlContainer,
  GlobalStyleMobile,
} from "./ApprovalDetailViewer.styles";
import useApprovalStore from "@app/store/useApprovalStore";
import { approvalApi } from "@app/apis/approval.api";
import { formatDate } from "@app/utils/dateUtils";
import type { AppApproverDto } from "@app/types/approval";

const { Content } = Layout;

const SIGN_ROOM_SELECTORS = [
  ".tbl-edi-header .editorSignRoom",
  "td.editorSignRoom",
  ".editorSignRoom",
  ".tbl-edi-header .editorSignRoomSusin",
  ".editorSignRoomSusin",
] as const;

const findSignRoom = (root: Element): HTMLElement | null => {
  for (const sel of SIGN_ROOM_SELECTORS) {
    const el = root.querySelector(sel);
    if (el) return el as HTMLElement;
  }
  return null;
};

const buildApprovalStampsHtml = (
  approversList: AppApproverDto[],
  posOptions: { value: string; label: string }[],
): string => {
  const esc = (s: string) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const sorted = [...approversList].sort(
    (a, b) => (a.approverOrder ?? 0) - (b.approverOrder ?? 0),
  );
  const items = sorted
    .map((mgr) => {
      const isApprove =
        mgr.approvalResultCode === "APPROVE" || mgr.approvalResultCode === "1";
      const isReject =
        mgr.approvalResultCode === "REJECT" || mgr.approvalResultCode === "2";
      const dateStr = isApprove ? formatDate(mgr.approvedAt) : "";
      const positionName =
        posOptions.find(
          (opt) => String(opt.value) === String(mgr.approverPosition),
        )?.label ??
        mgr.approverPosition ??
        "결재자";
      const nameColor = isApprove ? "#38CAB3" : isReject ? "E03F61" : "#ddd";
      const nameText = isApprove ? esc(mgr.approverName ?? "") : "";
      const dateDisplay = dateStr === "-" ? "" : esc(dateStr);
      return `<div style="border:1px solid #ccc;width:80px;text-align:center;background:white;">
        <div style="background:#f5f5f5;font-size:11px;padding:2px 0;border-bottom:1px solid #ccc;">${esc(positionName)}</div>
        <div style="height:50px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:bold;">
          <span style="color:${nameColor}">${nameText}</span>
        </div>
        <div style="font-size:10px;border-top:1px solid #ccc;padding:2px 0;color:#666">${dateDisplay}</div>
      </div>`;
    })
    .join("");
  return `<div style="display:flex;justify-content:flex-end;margin-bottom:20px;gap:5px;width:100%;">${items}</div>`;
};

/** 문서번호 XSS 이스케이프 (백엔드와 동일 규칙) */
const escapeHtmlForDocNo = (raw: string): string =>
  String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * 양식 템플릿에 문서번호·본문을 치환해 표시용 HTML 조립 (백엔드 조립 제거 후 화면에서 1회만 수행).
 */
const assembleDetailHtml = (
  formTemplate: string,
  docNo: string,
  docContent: string,
): string => {
  if (!formTemplate || !formTemplate.trim()) return docContent ?? "";
  const safeDocNo = escapeHtmlForDocNo(docNo);
  const safeContent = docContent ?? "";
  return formTemplate
    .replace(
      '<p class="dsEdino">&nbsp;</p>',
      `<p class="dsEdino">${safeDocNo}</p>`,
    )
    .replace(
      '<div class="erpHtml">&nbsp;</div>',
      `<div class="erpHtml">${safeContent}</div>`,
    );
};

interface IProps {
  docData: AppDocumentDto | null;
  mode?: string | null;
  footerActions?: React.ReactNode;
  loading?: boolean;
  onOpenLineModal?: () => void;
  onFileKeyChange?: (newKey: number) => void;
  onDocDataChange?: (newData: AppDocumentDto) => void;
  onAssignReceiver?: (receiverId: string) => void;
  onReturnReceiver?: (receiverId: string) => void;
  allowAdd?: boolean;
  hideSidebar?: boolean;
  /** 인쇄 시 이 영역만 인쇄하기 위해 부모에서 전달하는 ref */
  printAreaRef?: React.RefObject<HTMLDivElement | null>;
}

const ApprovalDetailViewer: React.FC<IProps> = ({
  docData,
  mode,
  footerActions,
  loading,
  onOpenLineModal,
  onFileKeyChange,
  onDocDataChange,
  onAssignReceiver,
  onReturnReceiver,
  allowAdd = false,
  hideSidebar = false,
  printAreaRef,
}) => {
  const { userInfo } = useAuth();
  const { t } = useTranslation();
  const [mobile, setMobile] = useState(isMobile());
  const { positionOptions, fetchCommonCodes } = useApprovalStore();
  const fileWidgetRef = useRef<FileAttachmentWidgetRef>(null);
  const editorEdiViewRef = useRef<HTMLDivElement>(null);
  const [realFileCount, setRealFileCount] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      setMobile(isMobile());
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    fetchCommonCodes();
  }, []);

  const docContent = docData?.docContent ?? "";
  const mDocContent = docData?.mDocContent ?? "";
  const formTemplate = docData?.formTemplate ?? "";
  const docNo = docData?.docNo ?? "";

  const displayHtml = useMemo(() => {
    // 모바일 환경이고 모바일 전용 본문이 있는 경우 이를 우선 사용
    const targetContent = mobile && mDocContent ? mDocContent : docContent;
    return formTemplate
      ? assembleDetailHtml(formTemplate, docNo, targetContent)
      : targetContent;
  }, [formTemplate, docNo, docContent, mDocContent, mobile]);
  const hasEditorSignRoom = /editorSignRoom/i.test(displayHtml);
  const approvers =
    docData?.approverList?.filter((a) => a.approvalGbCode !== "S") ?? [];

  const docContentStable = useMemo(() => displayHtml, [displayHtml]);

  useLayoutEffect(() => {
    if (!hasEditorSignRoom) return;

    const resolveSignRoom = (): boolean => {
      const container =
        editorEdiViewRef.current ?? document.querySelector(".editorEdiView");
      const signRoom = container ? findSignRoom(container) : null;
      if (!signRoom) return false;
      signRoom.innerHTML = buildApprovalStampsHtml(approvers, positionOptions);
      return true;
    };

    if (resolveSignRoom()) return;

    const RETRY_DELAYS = [50, 150, 300];
    let rafId: number;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const scheduleRetry = (idx: number) => {
      if (idx >= RETRY_DELAYS.length) return;
      const next = () => {
        if (resolveSignRoom()) return;
        scheduleRetry(idx + 1);
      };
      timeoutId = setTimeout(next, RETRY_DELAYS[idx]);
    };

    rafId = requestAnimationFrame(() => {
      if (resolveSignRoom()) return;
      rafId = requestAnimationFrame(() => {
        if (resolveSignRoom()) return;
        scheduleRetry(0);
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [displayHtml, hasEditorSignRoom, approvers, positionOptions]);

  const [isRelatedDocModalOpen, setIsRelatedDocModalOpen] = useState(false);
  const [viewRefDocData, setViewRefDocData] = useState<AppDocumentDto | null>(
    null,
  );
  const [isViewRefDocModalOpen, setIsViewRefDocModalOpen] = useState(false);

  // Handle View Attached Doc
  const handleViewRelatedDoc = async (docId: number) => {
    try {
      const res = await approvalApi.getDocDetail(docId);
      if (res.success) {
        setViewRefDocData(res.data);
        setIsViewRefDocModalOpen(true);
      } else {
        message.error(res.message || "문서 조회 실패");
      }
    } catch (e) {
      console.error(e);
      message.error("문서 조회 중 오류가 발생했습니다.");
    }
  };

  if (loading && !docData) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        문서 로딩중...
      </div>
    );
  }

  if (!docData) {
    return <div style={{ padding: 40 }}>문서 정보가 없습니다.</div>;
  }

  const handleRelatedDocConfirm = (selectedDocs: AppDocumentDto[]) => {
    const newRelatedDocs: AppDocAttachDto[] = selectedDocs.map((d) => ({
      docId: docData.docId,
      refDocId: d.docId,
      refDocTitle: d.docTitle,
      refDocNo: d.docNo,
    }));

    const existing = docData.relatedDocList || [];
    const unique = [...existing, ...newRelatedDocs].filter(
      (doc, index, self) =>
        index === self.findIndex((t) => t.refDocId === doc.refDocId),
    );

    if (onDocDataChange) {
      onDocDataChange({
        ...docData,
        relatedDocList: unique,
      });
    }
    setIsRelatedDocModalOpen(false);
  };

  const handleRemoveRelatedDoc = (refDocId: number) => {
    if (!docData.relatedDocList) return;
    const newList = docData.relatedDocList.filter(
      (d) => d.refDocId !== refDocId,
    );
    if (onDocDataChange) {
      onDocDataChange({
        ...docData,
        relatedDocList: newList,
      });
    }
  };

  // const mobile = isMobile(); // 상태로 변경됨
  return (
    <div style={{ 
      display: "flex", 
      flexDirection: mobile ? "column" : "row",
      width: "100%",
      background: "#fff",
      minHeight: mobile ? "auto" : "100vh",
      height: mobile ? "auto" : "100vh",
      overflowX: "hidden",
      overflowY: mobile ? "visible" : "hidden"
    }}>
      {mobile && <GlobalStyleMobile />}
      <div
        className="approval-content-area"
        style={{
          flex: "1 1 auto",
          minWidth: 0,
          overflowY: mobile ? "visible" : "auto",
          overflowX: "hidden",
          background: "#fff",
          borderRadius: 8,
          boxShadow: mobile ? "none" : "0 1px 2px rgba(0,0,0,0.06)",
          height: mobile ? "auto" : "100%",
          position: "relative",
          width: "100%"
        }}
      >
        <div 
          style={{ 
            padding: "10px 15px", 
            borderBottom: "1px solid #eee", 
            background: "#fafafa",
            display: mobile ? "flex" : "none",
            justifyContent: "space-between",
            alignItems: "center",
            position: "sticky",
            top: 0,
            zIndex: 10
          }}
        >
          <div style={{ fontWeight: "bold", fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {docData.docTitle}
          </div>
          <div style={{ fontSize: "12px", color: "#666" }}>
            {docData.statusCode === "3" ? t("완료") : t("진행중")}
          </div>
        </div>
        <HtmlContainer
          ref={
            printAreaRef && "current" in printAreaRef
              ? (printAreaRef as React.RefObject<HTMLDivElement | null>)
              : undefined
          }
          style={{ minHeight: mobile ? "300px" : "auto", padding: mobile ? "0" : "24px" }}
        >
          <div 
            ref={editorEdiViewRef as React.MutableRefObject<HTMLDivElement | null>} 
            className="editorEdiView" 
            style={{ 
              width: mobile ? "100%" : "19cm",
              maxWidth: mobile ? "100%" : "none",
              boxSizing: mobile ? "border-box" : "content-box",
              margin: mobile ? "0" : "0.5cm auto"
            }}
          >
            <div dangerouslySetInnerHTML={{ __html: docContentStable || `<div style="padding:40px;text-align:center;color:#999;background:#fff;">${t?.("결재 본문 내용이 없습니다.") || "결재 본문 내용이 없습니다."}</div>` }} />
            {docData.approverList &&
              docData.approverList.filter((a) => a.approvalGbCode === "S")
                .length > 0 && (
                <div
                  className="approval-print-oci-se"
                  style={{
                    marginTop: 15,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    borderTop: "1px solid #e0e0e0",
                    paddingTop: 10,
                  }}
                >
                  <div
                    className="approval-print-oci-se-label docu-edi-name"
                    style={{
                      width: "100%",
                      marginBottom: 8,
                      color: "#333",
                    }}
                  >
                    [OCI-SE]
                  </div>
                  <ApprovalStamps
                    approvers={docData.approverList
                      .filter((a) => a.approvalGbCode === "S")
                      .map((r, idx) => {
                        const foundPos = positionOptions.find(
                          (opt: { value: string; label: string }) =>
                            String(opt.value) === String(r.approverPosition),
                        );
                        const positionName = foundPos
                          ? foundPos.label
                          : r.approverPosition ||
                            r.approverDeptName ||
                            "수신부서";

                        return {
                          approverId: r.approverId || String(idx),
                          approverName: r.approverName || "담당자",
                          approverPosition: positionName,
                          approvalResultCode: r.approvalResultCode,
                          updatedAt: r.updatedAt,
                          approverOrder: r.approverOrder || idx,
                          approvedAt: r.approvedAt,
                        };
                      })}
                  />
                </div>
              )}
          </div>
        </HtmlContainer>
      </div>

      {!hideSidebar && (
        <div 
          className="approval-sidebar-area"
          style={{ 
            flexShrink: 0,
            width: mobile ? "100%" : "700px",
            minWidth: mobile ? "100%" : "700px",
            maxWidth: mobile ? "100%" : "700px",
            background: mobile ? "#efefef" : "#fff", 
            borderLeft: mobile ? "none" : "1px solid #e8e8e8",
            borderTop: mobile ? "8px solid #efefef" : "none",
            display: "flex",
            flexDirection: "column",
            height: mobile ? "auto" : "100vh",
            boxSizing: "border-box",
            paddingBottom: mobile ? "40px" : "0"
          }}
        >
          <SidebarContent>
            <div className="approval-sidebar approval-sidebar__top">
              <div className="approval-sidebar__panel approval-sidebar__panel--file">
                <div className="approval-sidebar__panel-header">
                  <span className="approval-sidebar__panel-title">
                    첨부파일 ({realFileCount})
                  </span>
                  <div className="approval-sidebar__actions">
                    {(mode === "draft" || allowAdd) && (
                      <Upload
                        showUploadList={false}
                        customRequest={async ({ file, onSuccess, onError }) => {
                          try {
                            const formData = new FormData();
                            formData.append("files", file as RcFile);
                            formData.append(
                              "eatKey",
                              String(docData.fileKey || 0),
                            );

                            const res = await uploadFile(formData);
                            if (res.success) {
                              message.success("파일이 업로드되었습니다.");
                              onSuccess && onSuccess(res.data);

                              const newKey = res.data?.dataSeq;
                              if (
                                newKey &&
                                newKey !== docData.fileKey &&
                                onFileKeyChange
                              ) {
                                onFileKeyChange(newKey);
                              }

                              if (fileWidgetRef.current) {
                                fileWidgetRef.current.refresh();
                              }
                            } else {
                              message.error(res.message || "업로드 실패");
                              onError && onError(new Error(res.message));
                            }
                          } catch (e) {
                            console.error(e);
                            message.error("업로드 중 오류 발생");
                            onError && onError(e as Error);
                          }
                        }}
                      >
                        <FormButton size="small">추가</FormButton>
                      </Upload>
                    )}
                  </div>
                </div>
                <div className="approval-sidebar__panel-body">
                  <FileAttachmentWidget
                    ref={fileWidgetRef}
                    fileKey={docData.fileKey}
                    fileCount={docData.fileCount || 0}
                    readOnly={mode !== "draft" && !allowAdd}
                    onFileCountChange={setRealFileCount}
                    hideHeader={true}
                  />
                </div>
              </div>

              <div className="approval-sidebar__panel approval-sidebar__panel--doc">
                <div className="approval-sidebar__panel-header">
                  <span className="approval-sidebar__panel-title">
                    첨부문서
                  </span>
                  <div className="approval-sidebar__actions">
                    {(mode === "draft" || allowAdd) && (
                      <FormButton
                        size="small"
                        onClick={() => setIsRelatedDocModalOpen(true)}
                      >
                        추가
                      </FormButton>
                    )}
                  </div>
                </div>
                <div className="approval-sidebar__panel-body approval-sidebar__panel-body--no-padding">
                  <Table
                    dataSource={docData.relatedDocList || []}
                    columns={[
                      {
                        title: "제목",
                        dataIndex: "refDocTitle",
                        key: "refDocTitle",
                        ellipsis: true,
                        render: (text: string, record: AppDocAttachDto) => (
                          <a
                            onClick={() =>
                              handleViewRelatedDoc(record.refDocId)
                            }
                            style={{ cursor: "pointer" }}
                          >
                            {text}
                          </a>
                        ),
                      },
                      {
                        title: "삭제",
                        key: "action",
                        width: 50,
                        align: "center",
                        render: (_, record) =>
                          mode === "draft" && (
                            <FormButton
                              type="text"
                              danger
                              size="small"
                              icon={<DeleteOutlined />}
                              onClick={() =>
                                handleRemoveRelatedDoc(record.refDocId)
                              }
                            />
                          ),
                      },
                    ]}
                    rowKey="refDocId"
                    pagination={false}
                    size="small"
                  />
                </div>
              </div>
            </div>

            <div
              className={mobile ? "approval-sidebar__panel" : ""}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
                overflow: "hidden",
                width: "100%",
                background: mobile ? "#fff" : "transparent",
                borderRadius: mobile ? "8px" : "0",
                border: mobile ? "1px solid #e8e8e8" : "none",
                padding: mobile ? "10px" : "0",
              }}
            >
              <Tabs
                defaultActiveKey="1"
                size="small"
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
                tabBarExtraContent={
                  (mode === "draft" ||
                    (allowAdd && docData?.statusCode === "2")) && (
                    <FormButton size="small" onClick={onOpenLineModal}>
                      결재선 지정
                    </FormButton>
                  )
                }
                items={[
                  {
                    key: "1",
                    label: "결재현황",
                    children: (
                      <div style={{ height: "100%", overflowY: "auto" }}>
                        <ApprovalStatusTable
                          approvers={(docData.approverList || []).filter(
                            (a) => a.approvalGbCode !== "S",
                          )}
                        />
                        <ReceiverApprovalStatus
                          docData={docData}
                          userInfo={userInfo}
                          onAssignReceiver={onAssignReceiver}
                          onReturnReceiver={onReturnReceiver}
                        />
                      </div>
                    ),
                  },
                  {
                    key: "2",
                    label: "참조",
                    children: (
                      <div style={{ height: "100%", overflowY: "auto" }}>
                        <ApprovalReceiverTable
                          receivers={[]}
                          referees={docData.refereeList || []}
                        />
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </SidebarContent>

          {footerActions && (
            <div
              style={{
                borderTop: "1px solid #eee",
                background: "#fdfdfd",
                display: "flex",
                flexDirection: "column",
                gap: "5px",
                padding: "10px"
              }}
            >
              {footerActions}
            </div>
          )}
        </div>
      )}

      <RelatedDocSelectionModal
        open={isRelatedDocModalOpen}
        onClose={() => setIsRelatedDocModalOpen(false)}
        onConfirm={handleRelatedDocConfirm}
        disableRemove={["2", "3", "5", "6", "7"].includes(
          docData.statusCode || "",
        )}
        initialSelectedDocs={(docData.relatedDocList || []).map((d) => ({
          docId: d.refDocId,
          docTitle: d.refDocTitle || "",
          docNo: d.refDocNo || "",
          docBox: "COMPLETED",
          writerName: "",
          writerDeptName: "",
          statusCode: "3",
          approvalGb: "1",
        }))}
      />

      {isViewRefDocModalOpen && viewRefDocData && (
        <Modal
          open={isViewRefDocModalOpen}
          onCancel={() => setIsViewRefDocModalOpen(false)}
          width={1000}
          footer={null}
          destroyOnClose
          centered
          className="modal-layout"
        >
          <ApprovalDetailViewer
            docData={viewRefDocData}
            mode="view"
            hideSidebar={true}
          />
        </Modal>
      )}
    </div>
  );
};

export default ApprovalDetailViewer;
