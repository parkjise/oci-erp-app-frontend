import styled, { css } from "styled-components";
import * as mixins from "@/styles/mixins";

export const StatusSection = styled.section`
  width: 400px;
`;

export const StatusList = styled.ul`
  ${mixins.grid({
    columns: "repeat(2,1fr)",
    columnGap: "20px",
    rowGap: "20px",
  })}
`;

export const StatusItem = styled.li``;

export const StatusCard = styled.article`
  padding: 10px 20px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: linear-gradient(
    114deg,
    rgba(255, 255, 255, 0.9) 3.47%,
    rgba(255, 255, 255, 0.63) 97.31%
  );
  box-shadow: 14px 17px 29px 0 rgba(0, 0, 0, 0.03);
  backdrop-filter: blur(10px);
  .status-card {
    &__content {
      ${mixins.flex("center", "space-between")}
    }
    &__term {
      ${mixins.flex("center", "flex-start", "row", "20px")}
    }
    &__label {
      ${mixins.text("14px")}
      font-weight: 300;
    }
    &__icon {
      ${mixins.flex("center", "center")}
      border-radius: 50%;
      width: 42px;
      height: 42px;
      i {
        ${mixins.text("24px")}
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
    &__count {
      ${mixins.text("30px", 600)}
      color: ${({ theme }) => theme.colors.neutral[800]};
    }
    &__label {
      ${mixins.text("14px", 300)}
      color: ${({ theme }) => theme.colors.neutral[600]};
    }
  }
`;

export const StatusIcon = styled.span``;

export const StatusLabel = styled.span``;

export const StatusCount = styled.span``;
