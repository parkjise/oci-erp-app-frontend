import styled from "styled-components";
import { Modal } from "antd";
import * as mixins from "@styles/mixins";
export const StyledModal = styled(Modal)`
  .ant-modal-content {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  .ant-modal-header {
    padding: 12px 24px;
    border-bottom: 1px solid #e8e8e8;
    margin-bottom: 0;
  }
  .ant-modal-title {
    font-size: 16px;
    font-weight: 600;
  }
  .ant-modal-body {
    padding: 0;
    height: 600px;
  }
  .ant-modal-footer {
    padding: 8px 16px;
    background: #fff;
    border-top: 1px solid #e8e8e8;
    text-align: right;
  }
`;

export const ModalBody = styled.div`
  display: flex;
  height: 600px;
  width: 100%;
  padding: 16px;
  gap: 5px;
`;

export const LeftPanel = styled.div`
  width: 45%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  min-width: 0; // Fix for flex child overflow
  ${mixins.Card()}
  & .ant-tabs {
    height: 40px;
  }
`;

export const CenterPanel = styled.div`
  width: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
`;

export const RightPanel = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  overflow: hidden;
  min-width: 0; // Fix for flex child overflow
  ${mixins.Card()}
`;

export const TabExtraContent = styled.div`
  display: flex;
  align-items: center;
  padding-right: 0px; // Tabs extra content spacing fix
`;

export const TitleArea = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
`;

export const SectionHeader = styled.div`
  font-size: 14px;
  font-weight: 400;
  color: #434343;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 28px;

  .title {
    display: flex;
    align-items: center;
    /* &::before {
      content: "";
      display: inline-block;
      width: 4px;
      height: 14px;
      background-color: #1890ff;
      margin-right: 8px;
      border-radius: 2px;
    } */
  }

  // Removed border-bottom for cleaner look, or verify if user wants it
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 8px;
  width: 100%;
`;

export const TreeContainer = styled.div`
  flex: 1;
  border: 1px solid #e5e8eb;
  border-radius: 6px;
  background-color: #fff;
  padding: 12px;
  overflow: auto;
  min-height: 220px;
`;

export const GridContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  /* border: 1px solid #d9d9d9; */
  border-radius: 0px;
  background-color: #fff;
  overflow: hidden;
  min-height: 180px;

  .ag-theme-alpine {
    --ag-header-height: 36px;
    --ag-row-height: 36px;
    --ag-font-size: 13px;
    --ag-header-background-color: #fafafa;
    --ag-borders: none;
    --ag-row-border-color: #f0f0f0;

    .ag-header {
      border-bottom: 1px solid #d9d9d9;
      font-weight: 600;
      color: #595959;
    }

    .ag-row {
      border-bottom-color: #f5f5f5;
    }

    /* Checkbox & Cell alignment fixes */
    .ag-cell {
      display: flex;
      align-items: center;
      /* Center text for most cells manually via column def, or here defaults */
    }

    .ag-cell-wrapper {
      display: flex;
      align-items: center;
      height: 100%;
    }

    .ag-checkbox-input-wrapper {
      font-size: 16px; // Adjust checkbox size look
      &.ag-checked::after {
        color: #1890ff;
      }
    }
  }

  & > div {
    height: 100% !important;
    width: 100% !important;
  }
`;

export const FooterButtonContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  & .ant-btn.navy {
    color: ${({ theme }) => theme.colors.white};
    font-size: 12px;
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
