import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button, Spin, message, Space, Modal, Input } from "antd";
import { FormButton } from "@components/ui/form";
import {
  CheckOutlined,
  PrinterOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { approvalApi } from "@app/apis/approval.api";
import { AppDocumentDto } from "@app/types/approval";
import { useAuth } from "@app/hooks/useAuth";
import ApprovalDetailViewer from "@app/components/ApprovalDetail/ApprovalDetailViewer";
import { ApprLineSelectionModal } from "@app/components/ApprovalDetail/ApprLineSelectionModal";
import styled from "styled-components";

export const ApprovalWrite = styled.div`
  display: flex;
  gap: 5px;
  justify-content: flex-end;
  padding-right: 20px;
  flex-wrap: wrap;

  @media (max-width: 1024px) {
    justify-content: center;
    padding: 0 10px;
    width: 100%;
  }
`;

import useApprovalStore from "@app/store/useApprovalStore"; // Import Store

const ApprovalWritePage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const docId = searchParams.get("docId");
  const mode = searchParams.get("mode");

  const [loading, setLoading] = useState(false);
  const [docData, setDocData] = useState<AppDocumentDto | null>(null);
  const printAreaRef = useRef<HTMLDivElement>(null);

  const { token, userInfo } = useAuth(); // Destructure userInfo
  const { fetchCommonCodes } = useApprovalStore(); // Use Store

  useEffect(() => {
    // Fetch Common Codes on Mount
    fetchCommonCodes();
  }, [fetchCommonCodes]);

  useEffect(() => {
    if (!token) return;

    if (docId) {
      const id = Number(docId);
      if (!isNaN(id)) {
        loadDocument(id);
      } else {
        message.error(`${t("MSG_EA_0011")}: ${docId}`);
      }
    }
  }, [docId, token]);

  const loadDocument = async (id: number) => {
    try {
      setLoading(true);
      const res = await approvalApi.getDocDetail(id);
      if (res.success && res.data) {
        setDocData(res.data);
      } else {
        message.error(res.message || t("MSG_EA_0012"));
      }
    } catch (err: any) {
      console.error(err);
      message.error(t("MSG_EA_0012"));
    } finally {
      setLoading(false);
    }
  };

  // Role based checks
  // 1. Am I the current approver?
  const isMyTurn = useMemo(() => {
    if (!docData || !userInfo) return false;
    const { statusCode, approverList } = docData;

    // Status 2: Main Approval, Status 6: Receiver Approval
    if (statusCode !== "2" && statusCode !== "6") return false;

    // Find the first person in the line who hasn't approved yet (excluding Notify type '1')
    const nextInLine = approverList?.find(
      (a) => !a.approvalResultCode && a.approvalTypeCode !== "1",
    );
    if (!nextInLine) return false;

    // Check if it's me
    const isMe =
      nextInLine.approverId === userInfo?.guid ||
      nextInLine.approverGuid === userInfo?.guid ||
      (userInfo?.userId &&
        (nextInLine.approverId === userInfo.userId ||
          nextInLine.approverGuid === userInfo.userId ||
          nextInLine.approverId === String(userInfo.userId)));

    return isMe;
  }, [docData, userInfo]);

  // 2. Am I a referee?
  // 2. Am I a referee?
  const isMyReference = useMemo(() => {
    if (!docData || !userInfo) return false;
    const myId = userInfo?.guid || userInfo?.userId; // Fallback to userId
    if (!myId) return false;
    // Only check refereeList, not receiverList (Receiver Approvers are not Referees)
    return docData.refereeList?.some((r) => r.receiverId === myId);
  }, [docData, userInfo]);

  // 3. Am I the Receiver Master (Department Head/Member) in Status 5?
  const isReceiverStandby = useMemo(() => {
    if (!docData || !userInfo) return false;
    // Status 5 (Waiting for Receiver) AND (My Dept Code == Receive Dept Code OR (I am the specified receiver - handled by receiveDeptCode usually))
    // Assuming receiveDeptCode check is sufficient for Dept members.
    return (
      docData.statusCode === "5" &&
      docData.receiveDeptCode === userInfo.deptCode
    );
  }, [docData, userInfo]);

  // Comment Modal State
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [commentAction, setCommentAction] = useState<"APPROVE" | "REJECT">(
    "APPROVE",
  );
  const [approvalComment, setApprovalComment] = useState("");

  const handleAction = (action: "APPROVE" | "REJECT") => {
    if (!docData) return;

    // Validation for Draft/Submit (unchanged)
    if (mode === "draft" && action === "APPROVE") {
      handleSubmitDraft(); // Separate draft submit logic
      return;
    }

    // Open Modal
    setCommentAction(action);
    setApprovalComment("");
    setIsCommentModalOpen(true);
  };

  const handleSubmitDraft = async () => {
    if (!docData) return;
    if (!docData.approverList || docData.approverList.length === 0) {
      message.error(t("MSG_EA_0013"));
      return;
    }
    if (docData.allowSingleSign === "N" && docData.approverList.length < 2) {
      message.error(t("MSG_EA_0014"));
      return;
    }

    if (!confirm(t("MSG_EA_0015"))) return;

    try {
      setLoading(true);

      // Re-draft Logic: If status is '4' (Rejected), create as NEW document? No, User requested to reuse DocID.
      let docToSave: any = { ...docData };
      if (docData.statusCode === "4" || docData.statusCode === "8") {
        // Keep existing DocID to reuse the number
        // docToSave.docId = null;
        // docToSave.docNo = null;

        docToSave.statusCode = "0";

        // Clear receiverList to prevent ORA-00001: Backend will auto-assign receivers for new doc.
        // Sending existing list + Backend Auto-assign causes duplicate key violation.
        // docToSave.receiverList = [];

        // Reset approver status
        if (docToSave.approverList) {
          docToSave.approverList = docToSave.approverList.map((a: any) => ({
            ...a,
            approvalResultCode: null,
            approvedAt: null,
            comment: null,
          }));
        }
      }

      // Filter out 'S' (Receiver) approvers from approverList to prevent duplication
      // (Backend will generate 'S' approvers from receiverList)
      if (docToSave.approverList) {
        docToSave.approverList = docToSave.approverList.filter(
          (a: any) => a.approvalGbCode !== "S",
        );
      }

      // Deduplicate refereeList
      if (docToSave.refereeList && docToSave.refereeList.length > 0) {
        const uniqueRefMap = new Map();
        docToSave.refereeList.forEach((r: any) => {
          if (r.receiverId) uniqueRefMap.set(r.receiverId, r);
        });
        docToSave.refereeList = Array.from(uniqueRefMap.values());
      }

      const saveRes = await approvalApi.saveDoc(docToSave as AppDocumentDto);
      if (!saveRes.success) {
        message.error(saveRes.message || t("MSG_EA_0016"));
        setLoading(false);
        return;
      }

      // Use the returned docId (new one if re-drafted)
      const targetDocId = saveRes.data
        ? (saveRes.data as any).docId || saveRes.data
        : docData.docId; // Adjust based on API return

      // NOTE: saveRes.data might be the Integer ID or the Object depending on backend
      // Assuming saveRes.data is the ID or object with docId.
      // Checking `approval.api.ts` is impossible now (I viewed before? No).
      // Browsing `ApprovalWritePage` code: `const newKey = res.data?.dataSeq;` for upload.
      // `saveDoc` return type validation needed?
      // Just fallback: `const savedDocId = saveRes.data?.docId || saveRes.data;`
      // Let's assume `saveRes.data` is the object or ID.

      const savedDocId =
        typeof saveRes.data === "object" && saveRes.data !== null
          ? (saveRes.data as any).docId
          : saveRes.data;

      const submitRes = await approvalApi.submitDocument(savedDocId);
      if (submitRes.success) {
        Modal.success({
          content: t("MSG_EA_0017"),
          onOk: () => {
            if (window.opener) {
              window.opener.postMessage(
                { type: "APPROVAL_COMPLETE", docId: savedDocId },
                "*",
              );
            }
            window.close();
          },
        });
      } else {
        message.error(submitRes.message || t("MSG_EA_0018"));
      }
    } catch (err) {
      message.error(t("MSG_EA_0019"));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmComment = async () => {
    if (!docData) return;
    try {
      setLoading(true);
      // Map action to code: APPROVE -> 1, REJECT -> 2
      const resultCode = commentAction === "APPROVE" ? "1" : "2";

      const res = await approvalApi.processSign(
        docData.docId,
        resultCode as any, // Cast to any to bypass strict type if needed, or update api type
        approvalComment,
      );
      if (res.success) {
        const msg =
          commentAction === "APPROVE" ? t("MSG_EA_0020") : t("MSG_EA_0021");
        Modal.success({
          content: msg,
          onOk: () => {
            if (window.opener) {
              window.opener.postMessage(
                { type: "APPROVAL_COMPLETE", docId: docData.docId },
                "*",
              );
            }
            setIsCommentModalOpen(false);
            window.close();
          },
        });
      } else {
        message.error(res.message || t("MSG_EA_0022"));
      }
    } catch (err) {
      message.error(t("MSG_EA_0019"));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    window.close();
  };

  /** 인쇄: ApprovalDetailViewer의 문서 본문+OCI-SE 결재란 영역만 인쇄 (숨겨진 iframe 사용, 스타일 fetch 후 인라인 주입) */
  const handlePrint = useCallback(async () => {
    const el = printAreaRef.current;
    if (!el) return;

    const iframe = document.createElement("iframe");
    iframe.style.cssText =
      "position:absolute;width:0;height:0;border:0;overflow:hidden;clip:rect(0,0,0,0);";

    document.body.appendChild(iframe);
    const doc = iframe.contentDocument;
    const win = iframe.contentWindow;
    if (!doc || !win) {
      document.body.removeChild(iframe);
      return;
    }

    const content = el.outerHTML;
    const styleParts: string[] = [];

    /** 인라인 CSS 내 url()을 스타일시트 출처 기준 절대 URL로 변환 (다중 origin 배포 시 폰트/이미지 로드 보정) */
    const rewriteCssUrls = (css: string, stylesheetUrl: string): string =>
      css.replace(/url\s*\(\s*([^)]+)\s*\)/g, (match, path) => {
        const p = path.trim().replace(/^['"]|['"]$/g, "");
        if (/^\s*data:/.test(p)) return match;
        try {
          return `url("${new URL(p, stylesheetUrl).href}")`;
        } catch {
          return match;
        }
      });

    // 1) link 스타일시트 fetch 후 인라인 <style>로 주입 (배포 환경에서도 스타일 확실 적용)
    const linkUrls: string[] = [];
    document.querySelectorAll("link[rel='stylesheet']").forEach((link) => {
      const href = link.getAttribute("href");
      if (href) {
        linkUrls.push(new URL(href, window.location.href).href);
      }
    });

    const fetched = await Promise.all(
      linkUrls.map(async (url) => {
        try {
          const res = await fetch(url);
          if (res.ok) {
            const css = await res.text();
            return { url, css };
          }
        } catch {
          /* fetch 실패 시 링크로 폴백 */
        }
        return { url, css: null };
      }),
    );

    fetched.forEach(({ url, css }) => {
      if (css) {
        styleParts.push(`<style>${rewriteCssUrls(css, url)}</style>`);
      } else {
        styleParts.push(`<link rel="stylesheet" href="${url}">`);
      }
    });

    // 2) 문서 내 기존 <style> 태그
    document.querySelectorAll("style").forEach((tag) => {
      const text = tag.textContent ?? "";
      if (text) styleParts.push(`<style>${text}</style>`);
    });

    // 2-2) 적용 중인 스타일 보강: document.styleSheets에서 규칙 수집 (동일 origin만)
    try {
      let styleSheetCss = "";
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          const rules = sheet.cssRules ?? sheet.rules;
          if (!rules) continue;
          for (const rule of Array.from(rules)) {
            const cssRule = rule as CSSRule;
            if (cssRule.cssText) styleSheetCss += cssRule.cssText;
          }
        } catch {
          /* cross-origin 등 접근 불가 시 스킵 */
        }
      }
      if (styleSheetCss.length > 0) {
        styleParts.push(`<style>/* from document.styleSheets */\n${styleSheetCss}</style>`);
      }
    } catch {
      /* 스타일시트 수집 실패 시 스킵 */
    }

    // 3) 인쇄용 오버라이드 스타일
    const printScale = 1;
    styleParts.push(
      `<style>
        body { margin: 0; }
        body > div {
          transform: scale(${printScale});
          transform-origin: top left;
        }
        @media print {
          html, body { height: auto !important; min-height: auto !important; overflow: visible !important; }
          body > div { height: auto !important; min-height: auto !important; overflow: visible !important; }
          .editorEdiView { height: auto !important; min-height: 21cm; }
        }
      </style>`,
    );
    const styleBlock = styleParts.join("\n");
    const baseHref = `${window.location.origin}/`;

    doc.open();
    doc.write(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><base href="${baseHref}"><title></title>${styleBlock}</head><body>${content}</body></html>`,
    );
    doc.close();

    win.focus();
    win.print();

    const removeIframe = () => {
      try {
        win.removeEventListener("afterprint", removeIframe);
        if (timeoutId !== undefined) clearTimeout(timeoutId);
        document.body.removeChild(iframe);
      } catch {
        /* already removed */
      }
    };

    win.addEventListener("afterprint", removeIframe);
    const timeoutId = setTimeout(removeIframe, 1000);
  }, [t]);

  // Modal State & Handlers
  const [isLineModalOpen, setIsLineModalOpen] = useState(false);

  // Receiver Line Modal State
  const [isRecvLineModalOpen, setIsRecvLineModalOpen] = useState(false);
  const [targetReceiverId, setTargetReceiverId] = useState<string | null>(null);

  const handleOpenLineModal = () => {
    setIsLineModalOpen(true);
  };

  const handleCloseLineModal = () => {
    setIsLineModalOpen(false);
  };

  // Receiver Action Handlers
  const handleAssignReceiver = (receiverId: string) => {
    setTargetReceiverId(receiverId);
    setIsRecvLineModalOpen(true);
  };

  const handleReturnReceiver = async (receiverId: string) => {
    if (!confirm(t("MSG_EA_0023"))) return;
    try {
      setLoading(true);
      const res = await approvalApi.processSign(
        docData!.docId,
        "2",
        t("MSG_EA_0024"),
      );
      if (res.success) {
        message.success(t("MSG_EA_0025"));
        loadDocument(docData!.docId);
      } else {
        message.error(res.message || t("MSG_EA_0026"));
      }
    } catch (e) {
      message.error(t("MSG_EA_0019"));
    } finally {
      setLoading(false);
    }
  };

  const handleReceiverLineConfirm = async (
    approvers: any[],
    referees: any[],
  ) => {
    if (!docData) return;

    // Ensure all have correct flags
    const newApprovers = approvers.map((a) => ({
      ...a,
      docId: docData.docId,
      approvalGbCode: "S",
      // Ensure GUID/ID logic is consistent
      approverId: a.approverId || a.approverGuid,
      approverGuid: a.approverGuid || a.approverId,
    }));

    // Keep non-S approvers + new S approvers
    const otherApprovers = (docData.approverList || []).filter(
      (a) => a.approvalGbCode !== "S",
    );
    const updatedList = [...otherApprovers, ...newApprovers];

    const updatedDoc = {
      ...docData,
      approverList: updatedList,
      refereeList: docData.refereeList, // Keep referees (assuming receiver modal doesn't touch regular referees)
    };

    if (isReceiverStandby) {
      // Status 5: Just update local state for the Save button
      setDocData(updatedDoc);
      message.info(t("MSG_EA_0027"));
    } else {
      // Other statuses (shouldn't happen often for assign, but just in case): Save immediately
      try {
        const res = await approvalApi.saveDoc(updatedDoc);
        if (res.success) {
          message.success(t("MSG_EA_0028"));
          loadDocument(docData.docId);
        } else {
          message.error(t("MSG_EA_0016"));
        }
      } catch (e) {
        message.error(t("MSG_EA_0019"));
      }
    }
    setIsRecvLineModalOpen(false);
  };

  const handleSaveReceiverLine = async () => {
    if (!docData) return;
    if (!confirm(t("MSG_EA_0029"))) return;

    try {
      setLoading(true);
      const res = await approvalApi.saveDoc(docData);
      if (res.success) {
        message.success(t("MSG_EA_0030"));
        // Refresh parent list and close
        if (window.opener) {
          window.opener.postMessage(
            { type: "APPROVAL_COMPLETE", docId: docData.docId },
            "*",
          );
        }
        window.close();
      } else {
        message.error(res.message || t("MSG_EA_0016"));
      }
    } catch (e) {
      message.error(t("MSG_EA_0019"));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReference = async () => {
    if (!docData) return;
    if (!confirm(t("MSG_EA_0031"))) return;

    try {
      setLoading(true);
      const res = await approvalApi.confirmRef(docData.docId);
      if (res.success) {
        message.success(t("MSG_EA_0032"));
        loadDocument(docData.docId); // Reload to update status
      } else {
        message.error(res.message || t("MSG_EA_0022"));
      }
    } catch (e) {
      console.error(e);
      message.error(t("MSG_EA_0019"));
    } finally {
      setLoading(false);
    }
  };
  const handleLineConfirm = (approvers: any[], referees: any[]) => {
    if (docData) {
      if (docData.allowSingleSign === "N" && approvers.length < 2) {
        message.warning(t("MSG_EA_0014"));
        return;
      }
      setDocData({
        ...docData,
        approverList: approvers,
        receiverList: docData.receiverList, // Preserve existing receiverList (Auto-assigned)
        refereeList: referees, // Assign selected referees to refereeList
      });
    }
    setIsLineModalOpen(false);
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
        <Spin size="large" tip={t("MSG_EA_0033")} />
      </div>
    );
  }

  return (
    <>
      <ApprovalDetailViewer
        docData={docData}
        mode={mode}
        loading={loading}
        printAreaRef={printAreaRef}
        onOpenLineModal={handleOpenLineModal}
        allowAdd={
          isReceiverStandby ||
          (isMyTurn &&
            (docData?.statusCode === "2" || docData?.statusCode === "6"))
        }
        onFileKeyChange={(newKey) => {
          if (docData) {
            setDocData({ ...docData, fileKey: newKey });
          }
        }}
        onDocDataChange={setDocData}
        onAssignReceiver={handleAssignReceiver}
        onReturnReceiver={handleReturnReceiver}
        footerActions={
          <div
            style={{
              textAlign: "center",
              padding: "16px 0",
              background: "#fff",
              borderTop: "1px solid #f0f0f0",
            }}
          >
            {/* Debug Info Removed */}
            <ApprovalWrite>
              {mode === "draft" ? (
                <>
                  <FormButton
                    className="navy"
                    onClick={() => handleAction("APPROVE")}
                  >
                    {t("기안")}
                  </FormButton>
                </>
              ) : (
                <>
                  {/* Status 5 & Receiver Master: Show Save Button */}
                  {isReceiverStandby && (
                    <FormButton
                      className="navy"
                      onClick={handleSaveReceiverLine}
                    >
                      {t("저장")}
                    </FormButton>
                  )}

                  {/* 결재자 (내 차례이고 결재중/수신결재중일 때) */}
                  {isMyTurn &&
                    (docData?.statusCode === "2" ||
                      docData?.statusCode === "6") && (
                      <>
                        <FormButton
                          className="navy"
                          onClick={() => handleAction("APPROVE")}
                        >
                          {t("결재")}
                        </FormButton>
                        <FormButton
                          danger
                          onClick={() => handleAction("REJECT")}
                        >
                          {t("반려")}
                        </FormButton>
                      </>
                    )}
                  {/* 참조자 (미확인 시) */}
                  {isMyReference &&
                    (() => {
                      const myId = userInfo?.guid || userInfo?.userId;
                      const meRef = docData?.refereeList?.find(
                        (r) => r.receiverId === myId,
                      );
                      const isProcessed = meRef?.isProcessed === "Y";
                      return isProcessed ? (
                        <FormButton disabled>{t("확인완료")}</FormButton>
                      ) : (
                        <FormButton
                          className="navy"
                          onClick={handleConfirmReference}
                        >
                          {t("확인완료")}
                        </FormButton>
                      );
                    })()}
                </>
              )}
              <FormButton onClick={handlePrint}>{t("인쇄")}</FormButton>
              {/* <FormButton>{t("PDF 저장")}</FormButton> */}
              <FormButton onClick={handleClose}>{t("닫기")}</FormButton>
            </ApprovalWrite>
          </div>
        }
      />
      {docData && (
        <ApprLineSelectionModal
          open={isLineModalOpen}
          onClose={handleCloseLineModal}
          onConfirm={handleLineConfirm}
          initialApprovers={(docData.approverList || []).filter(
            (a) => a.approvalGbCode !== "S",
          )}
          fixedApprovers={
            mode === "draft"
              ? []
              : (docData.approverList || []).filter(
                  (a) => a.approvalGbCode !== "S",
                )
          }
          initialReferees={(docData.refereeList || []).map((r) => ({
            ...r,
            approvalTypeCode: r.approvalTypeCode || "1", // Ensure '1' is set if missing
            approvalGbCode: r.approvalGbCode || "02",
          }))}
        />
      )}
      {docData && (
        <ApprLineSelectionModal
          open={isRecvLineModalOpen}
          onClose={() => setIsRecvLineModalOpen(false)}
          onConfirm={handleReceiverLineConfirm}
          initialApprovers={(docData.approverList || []).filter(
            (a) => a.approvalGbCode === "S",
          )}
          fixedApprovers={
            mode === "draft"
              ? []
              : (docData.approverList || []).filter(
                  (a) => a.approvalGbCode === "S",
                )
          }
          initialReferees={[]}
        />
      )}

      <Modal
        title={commentAction === "APPROVE" ? t("결재 승인") : t("결재 반려")}
        open={isCommentModalOpen}
        onOk={handleConfirmComment}
        onCancel={() => setIsCommentModalOpen(false)}
        okText="확인"
        cancelText="취소"
      >
        <p>
          {commentAction === "APPROVE" ? t("MSG_EA_0034") : t("MSG_EA_0035")}
        </p>
        <Input.TextArea
          rows={4}
          value={approvalComment}
          onChange={(e) => setApprovalComment(e.target.value)}
          placeholder={t("MSG_EA_0036")}
        />
      </Modal>
    </>
  );
};

export default ApprovalWritePage;
