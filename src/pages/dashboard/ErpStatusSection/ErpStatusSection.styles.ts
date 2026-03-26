import styled, { css } from "styled-components";
import * as mixins from "@/styles/mixins";

export const StatusSection = styled.section`
  width: 100%;
`;

export const SectionTitle = styled.h3`
  ${mixins.text("16px")}
  color: ${({ theme }) => theme.colors.neutral[800]};
`;

export const StatusList = styled.ul`
  /* ${mixins.flex("center", "flex-start", "row", "20px")} */
  ${mixins.grid({
    columns: "repeat(auto-fit,minmax(120px,1fr))",
    columnGap: "20px",
    rowGap: "20px",
  })}
  @media (max-width: 600px) {
    ${mixins.grid({
      columns: "repeat(auto-fit,minmax(130px,1fr))",
      columnGap: "10px",
      rowGap: "10px",
    })}
  }
`;

export const StatusItem = styled.li``;

export const StatusCard = styled.article`
  padding: 23px 20px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: linear-gradient(
    114deg,
    rgba(255, 255, 255, 0.9) 3.47%,
    rgba(255, 255, 255, 0.54) 97.31%
  );
  box-shadow: 14px 17px 29px 0 rgba(0, 0, 0, 0.03);
  backdrop-filter: blur(10px);
  @media (max-width: 600px) {
    padding: 10px;
  }
  .status-card {
    &__content {
      ${mixins.flex("flex-start", "flex-start", "column", "10px")}
      @media (max-width: 600px) {
        gap: 0;
      }
    }
    &__term {
      ${mixins.flex("center", "space-between", "row", "10px")}
      @media (max-width: 600px) {
        gap: 10px;
      }
    }
    &__label {
      ${mixins.text("14px", 300)}
      color: ${({ theme }) => theme.colors.neutral[600]};
    }
    &__icon {
      ${mixins.flex("center", "center")}
      border-radius: 50%;
      width: 32px;
      height: 32px;

      i {
        ${mixins.text("20px")}
      }
      @media (max-width: 600px) {
        width: 28px;
        height: 28px;
        i {
          ${mixins.text("18px")}
        }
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
    &__description {
      width: 100%;
      text-align: right;
      ${mixins.text("26px", 600)}
      color: ${({ theme }) => theme.colors.neutral[800]};
      @media (max-width: 600px) {
        ${mixins.text("24px", 600)}
      }
    }
  }
`;

export const StatusIcon = styled.span``;

export const StatusLabel = styled.span``;

export const StatusCount = styled.span``;
