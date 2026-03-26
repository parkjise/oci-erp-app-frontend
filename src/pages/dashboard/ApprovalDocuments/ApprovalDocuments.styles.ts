import styled from "styled-components";
import * as mixins from "@/styles/mixins";
export const Container = styled.section`
  margin-block: 60px;
  ${mixins.flex("flex-start", "flex-start", "column", "30px")}
`;

export const SectionHeader = styled.header``;

export const Title = styled.h2``;

export const TabNav = styled.nav`
  width: fit-content;
  @media (max-width: 600px) {
    width: 100%;
  }
  padding: 10px 30px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: linear-gradient(
    114deg,
    rgba(255, 255, 255, 0.6) 3.47%,
    rgba(255, 255, 255, 0.5) 97.31%
  );
  box-shadow: 14px 17px 29px 0 rgba(0, 0, 0, 0.03);
  backdrop-filter: blur(10px);
  @media (max-width: 600px) {
    width: 100%;
  }
`;

export const TabList = styled.ul`
  ${mixins.flex("center", "flex-start", "row", "30px")}
  @media (max-width: 600px) {
    overflow-x: auto;
    flex-wrap: nowrap;
    -webkit-overflow-scrolling: touch;
    &::-webkit-scrollbar {
      display: none;
    }
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
`;

export const TabItem = styled.li`
  flex-shrink: 0;
`;

export const TabButton = styled.button`
  font-family: "Pretendard";
  ${mixins.text("13px", 400)}
  color: ${({ theme }) => theme.colors.neutral[800]};
  background-color: transparent;
  border: none;
  cursor: pointer;
  &.approval-documents__tab-button {
    &--active {
      background-color: #000;
      border-radius: 29px;
      color: #fff;
      padding: 4px 12px;
    }
  }
`;

export const Content = styled.div`
  width: 100%;
`;

export const DocumentList = styled.ul`
  ${mixins.grid({
    columns: "repeat(auto-fit,minmax(320px,1fr))",
    columnGap: "20px",
    rowGap: "20px",
  })}
  @media(max-width:600px) {
    ${mixins.grid({
      columns: "repeat(auto-fit,minmax(320px,1fr))",
      columnGap: "10px",
      rowGap: "10px",
    })}
  }
`;

export const DocumentItem = styled.li`
  padding: 20px;
  height: 170px;
  max-height: 160px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: linear-gradient(
    114deg,
    #fff 3.47%,
    rgba(255, 255, 255, 0.9) 97.31%
  );
  box-shadow: 14px 17px 29px 0 rgba(0, 0, 0, 0.03);
  backdrop-filter: blur(10px);
`;

export const DocumentCard = styled.article`
  height: 100%;
  ${mixins.flex("flex-start", "space-between", "column")}
`;

export const DocumentHeader = styled.header`
  width: 100%;
  ${mixins.flex("flex-start", "space-between", "row")}
`;

export const AuthorInfo = styled.div`
  ${mixins.flex("flex-start", "space-between", "row", "10px")}
`;

export const Department = styled.span`
  ${mixins.text("13px")}
`;

export const AuthorName = styled.span`
  ${mixins.text("13px")}
  color:${({ theme }) => theme.colors.neutral[600]};
`;

export const DateText = styled.time`
  ${mixins.text("13px")}
  color:${({ theme }) => theme.colors.neutral[600]};
`;

export const DocumentTitle = styled.h3`
  all: unset;
  ${mixins.text("14px")}
  ${mixins.ellipsisLines(2)}
  a ,a:link,a:active {
    color: ${({ theme }) => theme.colors.neutral[900]};
  }
`;

export const MetaList = styled.div`
  ${mixins.flex("center", "flex-start", "row", "5px")}
`;

export const MetaItem = styled.span`
  display: inline-flex;
  padding: 2px 6px;
  ${mixins.text("13px")}
  border-radius: 2px;
  &.approval-documents__meta {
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
`;
