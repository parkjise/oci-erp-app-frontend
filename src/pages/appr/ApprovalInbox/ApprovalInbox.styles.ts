import styled from "styled-components";
import * as mixins from "@styles/mixins";
export const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
  /* background-color: #f5f7fa; */
  gap: 15px;
  @media (max-width: 900px) {
    padding: 0px;
  }
`;

export const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
`;

export const TitleArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;

  h2 {
    font-size: 24px;
    font-weight: 600;
    color: #1a1a1a;
    margin: 0;
  }
`;

export const YearSelectWrapper = styled.div`
  width: 120px;
`;

export const FilterBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  ${mixins.Card()}

  .left-actions {
    display: flex;
    gap: 10px;
  }

  .right-filters {
    display: flex;
    gap: 8px;
    align-items: center;
    & .ant-btn {
      height: 28px;
      box-shadow: none;
    }
    label {
      font-size: 13px;
    }
  }
`;

export const MainGridWrapper = styled.div`
  flex: 1;
  overflow: hidden;
  min-height: 300px;
  ${mixins.flex("center", "space-between", "column", "10px")}
  ${mixins.Card()}
  .main-grid__header {
    width: 100%;
    ${mixins.flex("center", "space-between")}
    & .ant-btn {
      height: 28px;
      box-shadow: none;
    }
  }
  .main-grid__search {
    ${mixins.flex("center", "flex-start", "row", "5px")}
    label {
      font-size: 13px;
    }
  }
  .ag-theme-alpine {
    border: none;
  }
`;

export const DetailPanelWrapper = styled.div`
  width: 100%;
  flex: 1;
  /* height: 250px; */
  background: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
  ${mixins.Card()}
  .active-tab {
    flex: 1;
    padding: 0;
  }
`;

export const TabHeader = styled.div`
  display: flex;
  border-bottom: 1px solid #eee;
  background: #fff;
  margin-bottom: 10px;
`;

export const TabItem = styled.div<{ active: boolean }>`
  padding: 10px 20px;
  cursor: pointer;
  font-weight: 400;
  font-size: 14px;
  color: ${({ active }) => (active ? "#434343" : "#666")};
  border-bottom: 2px solid
    ${({ active }) => (active ? "#434343" : "transparent")};
  background: ${({ active }) => (active ? "#fff" : "transparent")};
  transition: all 0.2s;

  &:hover {
    color: #434343;
  }
`;
