import React, { useEffect, useState } from "react";
import { List, Button, Empty, Upload } from "antd";
import * as mixins from "@styles/mixins";
import {
  PaperClipOutlined,
  UploadOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import styled from "styled-components";
import { getFileList, downloadFileUrl, FileItem } from "@app/apis/file.api";
import axiosInstance from "@app/utils/axiosInstance";

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px 0px 10px 10px;
  background: #fafafa;
  border-radius: 4px;
  border: 1px dashed #d9d9d9;
  width: 100%;
  height: 100%;
  overflow: hidden;
  & .ant-list {
    width: 100%;
    height: 100%;
    &-items {
      width: 100%;
      overflow-y: scroll;
      max-height: 215px;
      ${mixins.flex("flex-start", "flex-start", "column", "5px")}
      ${mixins.scrollbar()}
      scrollbar-gutter: stable;
    }
    &-item {
      width: 100%;
      background-color: #fff;
      border: 1px solid #e8e8e8;
      border-bottom: 1px solid #e8e8e8 !important;
      border-radius: 4px;
    }
    &-item-meta-title {
      a {
        font-size: 13px;
        line-height: 18px;
        font-weight: 500;
      }
    }
    & .ant-list-item-meta-description {
      font-size: 11px !important;
    }
    & .anticon-download {
      font-size: 18px;
    }
  }
`;

interface Props {
  fileKey?: number;
  fileCount?: number;
  readOnly?: boolean;
  onFileCountChange?: (count: number) => void;
  hideHeader?: boolean;
}

export interface FileAttachmentWidgetRef {
  refresh: () => void;
}

const FileAttachmentWidget = React.forwardRef<FileAttachmentWidgetRef, Props>(
  (
    {
      fileKey,
      fileCount = 0,
      readOnly = false,
      onFileCountChange,
      hideHeader = false,
    },
    ref,
  ) => {
    const [files, setFiles] = useState<FileItem[]>([]);

    const fetchFiles = () => {
      if (fileKey) {
        getFileList(fileKey)
          .then((res) => {
            if (res.success) {
              const fetchedFiles = res.data || [];
              setFiles(fetchedFiles);
              if (onFileCountChange) {
                onFileCountChange(fetchedFiles.length);
              }
            }
          })
          .catch((err) => {
            console.error(err);
          });
      } else {
        setFiles([]);
        if (onFileCountChange) {
          onFileCountChange(0);
        }
      }
    };

    useEffect(() => {
      fetchFiles();
    }, [fileKey]);

    React.useImperativeHandle(ref, () => ({
      refresh: fetchFiles,
    }));

    const handleDownload = async (item: FileItem) => {
      if (!fileKey || !item.uid) return;

      try {
        const url = downloadFileUrl(fileKey, item.uid);
        const response = await axiosInstance.get(url, {
          responseType: 'blob', // Important for binary data
        });

        // Create a blob link to download
        const blob = new Blob([response.data], { type: response.headers['content-type'] });
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', item.name); // Set file name
        document.body.appendChild(link);
        link.click();

        // Clean up
        link.parentNode?.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
      } catch (error) {
        console.error("Download failed:", error);
        // message.error("파일 다운로드에 실패했습니다."); // Optional: Add import { message } if needed
      }
    };

    return (
      <Container>
        <div
          style={{
            display: hideHeader ? (readOnly ? "none" : "flex") : "flex",
            justifyContent: hideHeader ? "flex-end" : "space-between",
            marginBottom: hideHeader ? 0 : "10px",
            alignItems: "center",
            height: hideHeader ? 0 : "auto",
            overflow: hideHeader ? "visible" : "hidden",
          }}
        >
          {!hideHeader && (
            <h4 style={{ margin: 0, color: "#666" }}>
              <PaperClipOutlined /> 첨부파일 ({files.length})
            </h4>
          )}
          {/* If header is hidden, we usually expect external control, but we can keep the button if needed. 
            However, user requested internal button to be hidden if header is hidden (or controlled externally).
            For now, let's only show if NOT hideHeader, OR if we want to support internal button with hidden header (which seems weird if we have external button).
            Let's hide it if hideHeader is true to rely on external button. */}
          {!readOnly && !hideHeader && (
            <Upload showUploadList={false} beforeUpload={() => false}>
              <Button size="small" icon={<UploadOutlined />}>
                추가
              </Button>
            </Upload>
          )}
        </div>

        {files.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="첨부된 파일이 없습니다."
            style={{ margin: "10px 0" }}
          />
        ) : (
          <List
            size="small"
            dataSource={files}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button
                    type="text"
                    size="small"
                    icon={<DownloadOutlined />}
                    onClick={() => handleDownload(item)}
                  />,
                ]}
              >
                <List.Item.Meta
                  avatar={<PaperClipOutlined />}
                  title={
                    <a onClick={() => handleDownload(item)}>{item.name}</a>
                  }
                  description={
                    item.size ? `${(item.size / 1024).toFixed(1)} KB` : ""
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Container>
    );
  },
);

export default FileAttachmentWidget;
