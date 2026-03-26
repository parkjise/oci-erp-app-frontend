import React, { useState, useEffect } from "react";
import { Modal, Button, Spin } from "antd";
import { CKEditor } from "ckeditor4-react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { SaveOutlined, CodeOutlined } from "@ant-design/icons";

// Helper to resolve static assets dynamically from the Remote origin (instead of Host)
const getAssetUrl = (assetPath: string) => {
    return new URL(assetPath, import.meta.url).href;
};

interface FormDesignerModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (content: string) => void;
    initialContent?: string;
}

const FormDesignerModal: React.FC<FormDesignerModalProps> = ({
    open,
    onClose,
    onSave,
    initialContent = "",
}) => {
    const { t } = useTranslation();
    const [content, setContent] = useState(initialContent);
    const [editorLoaded, setEditorLoaded] = useState(false);

    // Update content when modal opens
    useEffect(() => {
        if (open) {
            setContent(initialContent || "");
        }
    }, [open, initialContent]);

    const handleSave = () => {
        onSave(content);
        onClose();
    };

    const editorConfig = {
        // Toolbar configuration from AS-IS configEdiEdit.js
        toolbar: [
            { name: 'document', items: ['Source'] },
            { name: 'clipboard', items: ['Undo', 'Redo'] },
            { name: 'styles', items: ['Format', 'Font', 'FontSize', 'lineheight'] },
            { name: 'basicstyles', items: ['Bold', 'Italic', 'Underline', 'Strike', 'RemoveFormat', 'CopyFormatting'] },
            { name: 'colors', items: ['TextColor', 'BGColor'] },
            { name: 'align', items: ['JustifyLeft', 'JustifyCenter', 'JustifyRight', 'JustifyBlock'] },
            { name: 'links', items: ['Link', 'Unlink'] },
            { name: 'paragraph', items: ['NumberedList', 'BulletedList', '-', 'Outdent', 'Indent', '-', 'Blockquote'] },
            { name: 'insert', items: ['Image', 'Table', 'SpecialChar'] },
            { name: 'tools', items: ['Print', 'Maximize'] },
            { name: 'editing', items: ['Scayt'] }
        ],
        language: 'ko',
        font_names: '나눔명조/NanumMyeongjo;맑은 고딕/Malgun Gothic;굴림/Gulim;돋움/Dotum;바탕/Batang;궁서/Gungsuh;',
        font_defaultLabel: '맑은 고딕',
        fontSize_defaultLabel: '12px',
        fontSize_sizes: '12px;14px;16px',
        line_height: "1em;1.1em;1.2em;1.3em;1.4em;1.5em",
        allowedContent: true,
        forceSimpleAmpersand: true,
        height: 600,
        // Updated paths to dynamically load from the Remote origin using getAssetUrl
        contentsCss: [
            getAssetUrl('/css/init.css'),
            getAssetUrl('/css/layout.css'),
            getAssetUrl('/css/common.css'),
            getAssetUrl('/ckeditor4/contents.css'),
            getAssetUrl('/ckeditor4/contents-custom.css')
        ],
        extraPlugins: 'tableresize,imageresizerowandcolumn,uploadimage,tabletools,tableresizerowandcolumn,lineheight,quicktable,specialchar,image2',
        bodyClass: 'document-editor',
        format_tags: 'p;h1;h2;h3;pre',
        copyFormatting_allowRules: 'b s u i em strong; span{text-decoration,font-weight}',
        removeDialogTabs: 'image:advanced;link:advanced',
        pasteFilter: 'semantic-content',
        filebrowserUploadUrl: "/file/imageupload?type=image",
        stylesSet: [
            /* Inline Styles */
            { name: 'Marker', element: 'span', attributes: { 'class': 'marker' } },
            { name: 'Cited Work', element: 'cite' },
            { name: 'Inline Quotation', element: 'q' },
            /* Object Styles */
            {
                name: 'Special Container',
                element: 'div',
                styles: {
                    padding: '5px 10px',
                    background: '#eee',
                    border: '1px solid #ccc'
                }
            },
            {
                name: 'Compact table',
                element: 'table',
                attributes: {
                    cellpadding: '5',
                    cellspacing: '0',
                    border: '1',
                    bordercolor: '#ccc'
                },
                styles: {
                    'border-collapse': 'collapse'
                }
            },
            { name: 'Borderless Table', element: 'table', styles: { 'border-style': 'hidden', 'background-color': '#E6E6FA' } },
            { name: 'Square Bulleted List', element: 'ul', styles: { 'list-style-type': 'square' } }
        ]
    };

    return (
        <StyledModal
            title={
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <CodeOutlined />
                    <span>{t("양식 디자인 (CKEditor)")}</span>
                </div>
            }
            open={open}
            onCancel={onClose}
            width="90%"
            centered
            footer={[
                <Button key="close" onClick={onClose}>
                    {t("닫기")}
                </Button>,
                <Button
                    key="save"
                    type="primary"
                    icon={<SaveOutlined />}
                    onClick={handleSave}
                >
                    {t("저장")}
                </Button>,
            ]}
            maskClosable={false}
            destroyOnClose
        >
            <Container>
                {!editorLoaded && (
                    <div style={{ padding: 20, textAlign: 'center' }}>
                        <Spin tip="Loading Editor..." />
                    </div>
                )}
                <CKEditorWrap>
                    <CKEditor
                        initData={initialContent}
                        config={editorConfig}
                        editorUrl={getAssetUrl('/ckeditor4/ckeditor.js')} // Load from Remote origin dynamically
                        onInstanceReady={() => setEditorLoaded(true)}
                        onChange={(evt: any) => {
                            setContent(evt.editor.getData());
                        }}
                    />
                </CKEditorWrap>
            </Container>
        </StyledModal>
    );
};

const StyledModal = styled(Modal)`
    .ant-modal-content {
        height: 85vh;
        display: flex;
        flex-direction: column;
        overflow: hidden;
    }
    .ant-modal-body {
        flex: 1;
        overflow: hidden;
        padding: 0;
    }
`;

const Container = styled.div`
    height: 100%;
    display: flex;
    flex-direction: column;
    background-color: #fff;
    overflow-y: auto;
`;

const CKEditorWrap = styled.div`
    padding: 10px;
    /* Ensure editor takes full available height if needed, 
       though CKEditor 4 usually has fixed height or auto-grow */
`;

export default FormDesignerModal;
