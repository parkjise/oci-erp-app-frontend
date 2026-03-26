import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useFormLayoutMngStore } from "@app/store/appr/useFormLayoutMngStore";

const FormLayoutExecution: React.FC = () => {
    const { t } = useTranslation();
    const { selectedNode, setSelectedNode } = useFormLayoutMngStore();

    const handleExecChange = useCallback(
        (e: React.ChangeEvent<HTMLTextAreaElement>) => {
            if (!selectedNode) return;
            setSelectedNode({ ...selectedNode, mcfExec: e.target.value });
        },
        [selectedNode, setSelectedNode]
    );

    if (!selectedNode) return null;

    return (
        <div style={{ backgroundColor: "#fff", height: "100%", maxHeight: "100%", display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {/* Header Area matching DataForm styling */}
            <div style={{
                padding: "8px 16px",
                borderBottom: "1px solid #f0f0f0",
                backgroundColor: "#fafafa",
                fontWeight: 600,
                fontSize: "13px"
            }}>
                {t("실행문 / 레이아웃 소스 (HTML/XML)")}
            </div>

            {/* Editor Area */}
            <div style={{ flex: 1, padding: "16px", overflow: "hidden", display: "flex" }}>
                <textarea
                    value={selectedNode.mcfExec || ""}
                    onChange={handleExecChange}
                    style={{
                        flex: 1,
                        width: "100%",
                        height: "100%", /* Force fill */
                        fontFamily: "monospace",
                        padding: "12px",
                        border: "1px solid #d9d9d9",
                        borderRadius: "6px",
                        resize: "none",
                        outline: "none",
                    }}
                    placeholder={t("HTML/XML 레이아웃 소스를 입력하세요")}
                />
            </div>
        </div>
    );
};

export default FormLayoutExecution;
