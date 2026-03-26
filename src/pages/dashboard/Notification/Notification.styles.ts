import styled, { css } from "styled-components";
import * as mixins from "@/styles/mixins";

export const NotificationSection = styled.section`
  width: 430px;
  flex-shrink: 0;
  height: 129px;
  .approval-notification {
    &__summary {
      ${mixins.text("13px", 400)}
      padding-left: 10px;
      &-number {
        ${mixins.text("14px", 600)}
        color: ${({ theme }) => theme.colors.red};
        padding-inline: 5px;
      }
      @media (max-width: 300px) {
        display: block;
        padding-left: 0;
      }
    }
  }
  @media (max-width: 900px) {
    width: 100%;
    height: auto;
  }
`;

export const NotificationList = styled.ul`
  ${mixins.flex("flex-start", "space-between", "column", "10px")}
  height: 100%;
  padding: 15px 20px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: linear-gradient(
    114deg,
    rgba(255, 255, 255, 0.9) 3.47%,
    rgba(255, 255, 255, 0.54) 97.31%
  );
  box-shadow: 14px 17px 29px 0 rgba(0, 0, 0, 0.03);
  backdrop-filter: blur(10px);
`;

export const NotificationItem = styled.li`
  width: 100%;
  ${mixins.flex("center", "flex-start", "row", "10px")}
  .approval-notification {
    &__status {
      display: inline-flex;
      padding: 2px 6px;
      ${mixins.text("12px")}
      border-radius: 2px;
    }
    &__header {
      width: 100%;
      ${mixins.flex("center", "space-between")}
    }
    &__content {
      flex: 1;
      ${mixins.flex("center", "space-between", "row", "5px")}
      @media (max-width: 350px) {
        flex-direction: column;
        align-items: flex-start;
      }
    }
    &__text {
      ${mixins.text("13px", 300)}
      ${mixins.ellipsis}
      color: ${({ theme }) => theme.colors.neutral[900]};
      flex: 1;
      @media (max-width: 350px) {
        white-space: wrap;
      }
    }
    &__time {
      ${mixins.text("11px")}
      color: ${({ theme }) => theme.colors.neutral[800]};
    }
  }
  @media (max-width: 350px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;
