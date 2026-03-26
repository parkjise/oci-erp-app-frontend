import styled from "styled-components";
import { Modal } from "antd";
import * as mixins from "@styles/mixins";

export const StyledModal = styled(Modal)`
  .ant-modal-container {
    padding: 0;
    overflow: hidden;
  }
  .ant-modal-content {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  .ant-modal-header {
    padding: 15px 24px; // Reduced vertical padding
    border-bottom: 1px solid #e8e8e8;
    margin-bottom: 0;
  }
  .ant-modal-title {
    font-size: 16px;
    font-weight: 600;
    line-height: 22px;
  }
  .ant-modal-body {
    padding: 0;
    height: 600px;
    background-color: #f5f5f5;
  }
  .ant-modal-footer {
    margin-top: 0;
    padding: 12px 16px; // Reduced vertical padding
    background: #fff;
    border-top: 1px solid #e8e8e8;
    text-align: right;

    .ant-btn {
      height: 32px; // Reduced button height
      padding: 0 15px;
      border-radius: 2px;
      font-size: 13px; // Slightly smaller font
      &.save {
        background-color: #e02f2f;
        &:not(:disabled):not(.ant-btn-disabled):hover {
          border-color: #e02f2f;
          color: #fff;
        }
      }
    }
  }
  .ant-btn:not(:disabled):not(.ant-btn-disabled):hover {
    border-color: #747474;
    color: #747474;
  }

  // Override Input Search focus color
  .ant-input-search .ant-input:focus,
  .ant-input-search .ant-input-focused {
    border-color: #e8e8e8;
    box-shadow: none;
  }
  .ant-input-search .ant-input:hover {
    border-color: #747474;
  }
`;

export const ModalContainer = styled.div`
  display: flex;
  height: 100%;
  width: 100%;
  padding: 12px; // Reduced container padding
  gap: 5px;
  background-color: #f5f5f5;
`;

export const LeftPanel = styled.div`
  width: 45%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  height: 100%;
  ${mixins.Card()} /* border-right: 1px solid #d9d9d9; removed */
  /* padding-right: 10px; removed to keep spacing clean with gap */
  .ant-input,.ant-btn-compact-last-item {
    border-radius: 2px;
    border-color: #e5e8eb;
  }
`;

export const CenterPanel = styled.div`
  width: 50px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
`;

export const RightPanel = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  padding-left: 10px;
  overflow: hidden;
  ${mixins.Card()}
`;

export const SectionHeader = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 5px;
  display: flex;
  align-items: center;

  &::before {
    content: "";
    display: inline-block;
    /* width: 3px;
    height: 12px;
    background-color: #c0392b;
    margin-right: 6px; */
  }

  border-bottom: 1px solid #e8e8e8;
  padding: 0px 12px 8px 0px;
  margin: 0; // Remove margin for full width border
  width: 100%;
`;

// TreeContainer, UserGridContainer, SearchBarContainer remain similar but check borders
export const TreeContainer = styled.div`
  flex: 1;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  background-color: #fff;
  padding: 8px;
  overflow: auto;
  min-height: 150px;
`;

export const UserGridContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  /* border: 1px solid #d9d9d9; */
  border-radius: 4px;
  background-color: #fff;
  padding: 0;
  overflow: hidden;
  min-height: 150px;

  /* Ensure AgGrid takes full height */
  & > div {
    height: 100% !important;
    width: 100% !important;
  }
`;

export const SearchBarContainer = styled.div`
  padding: 8px;
  border-top: 1px solid #f0f0f0;
  background-color: #fafafa;
`;

export const SelectedGridWrapper = styled.div`
  flex: 1;
  height: 100%;
  overflow: hidden;
  padding: 0; // Padding handled by SectionHeader margin and grid container
  display: flex;
  flex-direction: column;
`;

export const RightCommandBar = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 0 10px;
  border-left: 1px solid #f0f0f0;
  gap: 8px;
  background-color: #fafafa;
`;

export const ModalBody = ModalContainer;
export const GridContainer = UserGridContainer;
export const ActionButtonContainer = CenterPanel;
// LeftPanel and RightPanel are already exported above.

export const FooterButtonContainer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`;
