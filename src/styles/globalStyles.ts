import { createGlobalStyle } from "styled-components";
import * as mixins from "@/styles/mixins";
export const GlobalStyle = createGlobalStyle`

  html,
  body {
    overflow-y: auto;
  }
  .approval{
    .approval-search--header{
      .approval-select{
        align-self: flex-end;
      }
      .search-conditions{
          ${mixins.flex("center", "flex-start", "row", "5px")}
      }
      @media (max-width: 600px) {
        width: 100%;
        .ant-form-item-label{
          padding-bottom: 0;
        }
        .search-conditions{
          width: 100%;
          flex: 1;
            ${mixins.flex("center", "flex-start", "row", "10px")}
          .ant-form-item{
            width: 100%;
            .ant-input{
              width: 100% !important;
            }
          }
        }
      }
      @media(max-width:480px) {
        width: 100%;
        align-self: flex-start;
        flex-wrap: wrap;
          .search-conditions{
        
        }
      }
    }
    @media (max-width: 600px) {
      .main-grid__header.main-approval--header{
        ${mixins.flex("flex-end", "flex-start", "column", "10px")}
        flex-wrap: wrap;
      }
      .ag-paging-page-size{
        .ag-label{
          display: none;
        }
      }
      .ag-paging-row-summary-panel{
        display: none;
      }
    }
    .approval-documents__meta {
      &-item {
        &--type {
          ${mixins.flex("center", "flex-start", "row", "3px")}
          background-color: ${({ theme }) =>
            theme.colors.approval.status.total.background};
          color: ${({ theme }) => theme.colors.approval.status.total.text};
        }

        &--total {
          background-color: ${({ theme }) =>
            theme.colors.approval.status.total.background};
          color: ${({ theme }) => theme.colors.approval.status.total.text};
        }
        &--progress {
          background-color: ${({ theme }) =>
            theme.colors.approval.status.inProgress.background};
          color: ${({ theme }) => theme.colors.approval.status.inProgress.text};
        }
        &--hold {
          background-color: ${({ theme }) =>
            theme.colors.approval.status.onHold.background};
          color: ${({ theme }) => theme.colors.approval.status.onHold.text};
        }
        &--rejected {
          background-color: ${({ theme }) =>
            theme.colors.approval.status.rejected.background};
          color: ${({ theme }) => theme.colors.approval.status.rejected.text};
        }
        &--completed {
          background-color: ${({ theme }) =>
            theme.colors.approval.status.completed.background};
          color: ${({ theme }) => theme.colors.approval.status.completed.text};
        }
        &--pending-approval {
          background-color: ${({ theme }) =>
            theme.colors.approval.status.pending.background};
          color: ${({ theme }) => theme.colors.approval.status.pending.text};
        }
      }
  }
  }
`;
