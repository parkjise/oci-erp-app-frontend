import styled from "styled-components";

export const DetailPanelContainer = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 10px;
  background: #fff;
  overflow-y: auto;

  /* Spacing between buttons and form */
  .detail-view__actions {
    margin-bottom: 12px;
  }

  /* Button spacing adjustment */
  .detail-view__actions-group--right {
    display: flex;
    gap: 8px !important;
  }

  /* 
     Table layout refinements:
     - thWidth is passed as 120px in DataForm.
     - tr height and alignment adjustment.
  */
  table {
    border-collapse: collapse;
    width: 100%;
  }

  tr {
    height: 38px; /* Standardize row height */
  }

  th,
  td {
    border: 1px solid ${({ theme }) => theme.colors.neutral[300]};
    vertical-align: middle;
    padding: 2px 8px; /* Tighter padding for consistency */
  }

  /* Specific fix for checkbox rows to prevent being taller */
  .ant-form-item {
    margin-bottom: 0;
  }

  .ant-checkbox-wrapper {
    display: flex;
    align-items: center;
    line-height: normal;
    white-space: nowrap;
  }

  td {
    white-space: nowrap;
  }

  /* Specific fix for Remark field which SHOULD wrap */
  td[colspan="7"] textarea,
  td[colspan="3"] textarea {
    white-space: normal;
  }

  /* Ensure detail panel content doesn't feel squashed */
  .detail-view__table {
    margin-top: 4px;
  }
`;
