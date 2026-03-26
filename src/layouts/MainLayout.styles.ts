import styled from "styled-components";
import * as mixins from "@/styles/mixins";
import { NavLink } from "react-router-dom";
export const Header = styled.header`
  height: 60px;
  background-color: transparent;

  padding-inline: 20px;
  ${mixins.flex("center", "space-between", "row")}
  h1 {
    all: unset;
    ${mixins.flex("center", "flex-start", "row", "10px")}
    z-index: 10;
    img {
      width: 90px;
      height: 19px;
    }
    span {
      ${mixins.text("14px", 500)}
      @media (max-width: 300px) {
        display: none;
      }
    }
  }
  .sidebar__toggle-button {
    display: none;
    /* position: absolute;
    right: 15px;
    left: auto;
    top: 15px;
    bottom: auto; */
    border: none;
    width: 28px;
    height: 28px;
    z-index: 102;
    &:hover {
      border: none !important;
    }
    i {
      font-size: 24px;
    }
    @media (max-width: 1280px) {
      display: block;
    }
  }
  @media (min-width: 1281px) {
    display: none;
  }
`;
export const Logout = styled.div`
  position: absolute;
  right: 40px;
  top: 20px;
  z-index: 10;
  .approval-layout__logout-button {
    cursor: pointer;
    width: 36px;
    height: 36px;
    background-color: #dc3545;
    color: #fff;
    border-radius: 50%;
    border: none;
    text-align: center;
    i {
      ${mixins.text("18px")}
    }
  }
  @media (max-width: 1280px) {
    right: 55px;
    top: 15px;
    .approval-layout__logout-button {
      width: 28px;
      height: 28px;
      i {
        ${mixins.text("16px")}
      }
    }
  }
`;
export const LayoutContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: #f2f4f6;
  /* overflow: hidden; */
  position: relative;
`;

export const Sidebar = styled.aside`
  width: 220px;
  background: white;
  border-right: 1px solid #eee;
  ${mixins.flex("flex-start", "flex-start", "column")}
  flex-shrink: 0;
  position: relative;
  z-index: 10;
  @media (max-width: 1280px) {
    display: none;
    &.active {
      display: block;
      position: fixed;
      width: 100%;
      height: 100%;
      top: 0;
      z-index: 101;
    }
  }
`;
export const LogoArea = styled.div`
  padding: 15px 20px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid #f0f0f0;

  h1 {
    font-size: 24px;
    font-weight: 800;
    color: #e02f2f; // ONERP Red
    margin: 0;
    letter-spacing: -0.5px;
    img {
      width: 80px;
      height: auto;
    }
  }
  span {
    font-size: 13px;
    color: #666;
    font-weight: 500;
  }
`;

export const MenuList = styled.nav`
  width: 100%;
  padding: 20px 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  .menu-2depth {
    margin-left: 50px;
    & a {
      padding-block: 0px;
      font-size: 13px;
      position: relative;
      font-weight: 400;
      /* display: none; */
      display: block;
      &.active {
        background-color: transparent;
        border-right: none;
        color: inherit;
      }
      &:before {
        content: "";
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: #e9edf4;
        position: absolute;
        left: 10px;
        top: 50%;
        transform: translateY(-50%);
      }
      &.active::before {
        background: #e02f2f;
      }
      &:hover {
        background-color: transparent;
      }
    }
  }
`;

export const MenuItem = styled(NavLink)`
  display: flex;
  align-items: center;
  padding: 10px 24px;
  color: #555;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
  gap: 12px;
  & .menu-icon {
    background-color: ${({ theme }) => theme.colors.neutral[100]};
    width: 26px;
    height: 26px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
  }
  i {
    font-size: 16px;
    font-weight: 400;
    color: ${({ theme }) => theme.colors.neutral[500]};
  }

  &:hover {
    & .menu-icon {
      background-color: #fff;
    }
    background-color: #f9f9f9;
    color: #e02f2f;
    i {
      color: #e02f2f;
    }
  }

  &.active {
    /* background-color: #fff1f0; */
    & .menu-icon {
      background-color: #fff;
    }
    background-color: #fff8f8;
    color: #e02f2f;
    border-right: 2px solid #e02f2f;
    i {
      color: #e02f2f;
    }
  }
`;

export const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
`;

export const ContentBody = styled.div`
  flex: 1;
  padding: 20px;
  /* overflow: auto; */
  position: relative;
`;
