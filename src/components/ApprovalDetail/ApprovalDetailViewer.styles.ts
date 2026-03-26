import styled, { createGlobalStyle } from "styled-components";
import { Layout } from "antd";
import * as mixins from "@styles/mixins";

const { Sider } = Layout;

export const GlobalStyleMobile = createGlobalStyle`
  @media (max-width: 1024px) {
    html, body {
      overflow-y: auto !important;
      height: auto !important;
      -webkit-overflow-scrolling: touch;
      position: relative !important;
    }
    #root {
      height: auto !important;
      overflow: visible !important;
    }
  }
`;

export const SidebarContent = styled.div`
  flex: 1;
  ${mixins.flex("stretch", "flex-start", "column", "10px")};
  overflow: hidden;
  padding: 15px;
  width: 100%;

  @media (max-width: 1024px) {
    padding: 15px !important;
    overflow: visible !important;
  }
  .approval-sidebar {
    &__top {
      height: 300px;
      ${mixins.flex("flex-start", "flex-start", "row", "10px")}

      @media (max-width: 1024px) {
        height: auto;
        flex-direction: column;
      }
    }
    &__panel {
      flex: 1;
      height: 100%;
      ${mixins.Card()}
      &-header {
        width: 100%;
        ${mixins.flex("center", "space-between", "row", "10px")}
      }
      &-title {
        width: 100%;
      }
      &-body {
        margin-top: 10px;
        height: calc(100% - 34px);

        @media (max-width: 1024px) {
          height: auto !important;
        }
      }
      
      @media (max-width: 1024px) {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 0 10px 0 !important;
        flex: none !important;
      }
    }
  }

  table {
    border-top: 1px solid #747474;
    border-radius: 0;
  }
  .ant-table-thead {
    .ant-table-cell {
      font-size: 13px;
      font-weight: 400;
      color: #434343;
      height: 34px;
    }
  }
`;

export const RightSidebar = styled(Sider)`
  background: #fff;
  border-left: 1px solid #e8e8e8;
  height: 100vh;

  @media (max-width: 1024px) {
    height: auto !important;
    border-left: none !important;
    border-top: 1px solid #e8e8e8 !important;
    max-width: 100% !important;
    min-width: 100% !important;
    width: 100% !important;
  }
  .ant-layout-sider-children {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .ant-tabs-nav {
    margin-bottom: 8px;
    padding: 0;
  }
  .ant-tabs-content-holder {
    padding: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .ant-tabs-content {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .ant-tabs-tabpane {
    height: 100%;
  }
  .ant-tabs-tabpane-active {
    display: flex;
    flex-direction: column;
  }
`;

/** 결재문서 뷰어 본문 스타일 (erptoedi.txt 기준) */
const docFont =
  '"Malgun Gothic", "맑은 고딕", "Nanum Gothic", "나눔 고딕", Gulim, Helvetica, "Apple SD Gothic Neo", sans-serif';

export const HtmlContainer = styled.div`
  background-color: #efefef;
  padding: 24px;

  @media (max-width: 1024px) {
    padding: 0px !important;
  }

  /* erptoedi 용지형 본문 (720px, 흰 용지) */
  && .editorEdiView {
    color: #000;
    padding: 2cm 1cm 1cm;
    margin: 0.5cm auto;
    background: 0px 0px rgb(255, 255, 255);
    box-shadow: rgba(0, 0, 0, 0.1) 0px 0px 5px;
    box-sizing: content-box;
    font-size: 10pt;
    font-family:
      "Malgun Gothic", "Nanum Gothic", 굴림, Gulim, Verdana, Helvetica,
      sans-serif;
    width: 19cm;
    min-height: 21cm;
    border-color: rgb(211, 211, 211);
    border-style: solid;
    border-width: 1px;
    line-height: 160%;
    height: auto;

    @media (max-width: 1024px) {
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      padding: 15px !important;
      box-sizing: border-box !important;
      min-height: auto !important;
      height: auto !important;
      overflow: visible !important;
      border: none !important;
    }
  }

  && .erpHtml {
     @media (max-width: 1024px) {
      width: 100% !important;
      overflow-x: auto !important;
    }
  }

  && .ociTable {
    width: 720px;
    padding-top: 10px;
    
    @media (max-width: 1024px) {
      width: 100% !important;
      max-width: 100% !important;
      display: table !important;
      table-layout: fixed !important;
      margin: 0 !important;
    }
  }

  /* 본문 내 모든 테이블 강제 제어 (모바일 깨짐 방지 핵심) */
  @media (max-width: 1024px) {
    && .editorEdiView table {
      width: max-content !important;
      min-width: 100% !important;
      max-width: none !important;
      table-layout: auto !important;
      word-break: normal !important;
      margin-left: 0 !important;
      margin-right: 0 !important;
      box-sizing: border-box !important;
      border-collapse: collapse !important;
      height: auto !important;
    }
    && .editorEdiView td, 
    && .editorEdiView th {
      word-break: break-all !important;
      padding: 4px 2px !important;
      font-size: 8.5pt !important;
      height: auto !important;
      min-width: 0 !important;
      line-height: 1.4 !important;
    }
    && .editorEdiView img {
      max-width: 100% !important;
      height: auto !important;
      display: block !important;
      margin: 5px auto !important;
    }
    && .editorEdiView .erpHtml {
      padding: 0 !important;
      overflow-x: auto !important;
      width: 100% !important;
      -webkit-overflow-scrolling: touch;
    }
    /* 본문 내 인라인 스타일로 지정된 fixed width 강제 해제 */
    && .editorEdiView *[style*="width"] {
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    /* 모바일에서는 도장 영역(결재방) 숨김 */
    && .editorSignRoom,
    && .editorSignRoomSusin {
      display: none !important;
    }
  }
  && .tbl-edi-header {
    margin-bottom: 20px;
    border-collapse: collapse;
    vertical-align: text-bottom;
    width: 100%;
    border: none !important;
  }
  && .tbl-edi-header td,
  && .tbl-edi-header th {
    border: none !important;
    padding: 8px;
    vertical-align: top;
  }
  && .tbl-edi-header .editorSignRoom {
    text-align: right;
    vertical-align: top;
  }
  && .tbl-edi-header table {
    border-collapse: collapse;
    border: none !important;
  }
  && .tbl-edi-header table td,
  && .tbl-edi-header table th {
    border: none !important;
  }

  && .editorSignRoom,
  && .editorSignRoomSusin {
    .srTitle {
      line-height: 28px;
      width: 19px;
      padding-top: 1px;
    }
    .sboxdivwrap {
      margin-bottom: 1px;
      display: flex;
      justify-content: flex-end;
      ul {
        border: 1px solid #000;
        border-left: none;
        padding: 0;
        display: flex;
        width: fit-content;
        margin: 0;
        list-style: none;
        li {
          display: flex;
          border-left: 1px solid #000;
          text-align: center;
          font-size: 12px;
          line-height: 100%;
          color: #000;
          flex-direction: column;
          div {
            padding: 2pt 0;
            min-width: 60px;
            letter-spacing: 1.1pt;
            &:nth-of-type(2),
            &:nth-child(2) {
              border-top: 1px solid #000;
              border-bottom: 1px solid #000;
              height: 50px;
              display: table;
              span {
                display: table-cell;
                vertical-align: middle;
              }
            }
            &:nth-of-type(3),
            &:nth-child(3) {
              padding: 1px 0;
            }
          }
        }
      }
    }
  }
  && .editorSignRoomSusin {
    display: flex;
    width: 100%;
    justify-content: space-between;
    .sboxdivwrap ul li div {
      min-width: 55px;
    }
    .sboxdivwrap ul li div:nth-child(2) {
      width: 60px;
    }
  }

  && .sbox-ci {
    font-size: 19pt;
    font-weight: bold;
    letter-spacing: 1pt;
    vertical-align: middle;
    margin-top: 21px;
    width: 215px;
  }
  && .tblSusin {
    width: 100%;
  }
  && .item-signbox {
    display: flex;
    justify-content: space-between;
    width: 100%;
  }
  && .item-signbox li:nth-child(1) {
    width: calc(100% - 220px);
    border: 0;
    display: flex;
  }
  && .item-signbox li:nth-child(2) {
    width: 220px;
    border: 0;
  }

  && .docu-edi-dsedino {
    border: none !important;
    margin-bottom: 5px;
  }
  && .docu-edi-dsedino table {
    border-collapse: collapse;
    font-size: 10pt;
    line-height: 140%;
    width: auto;
    padding: 0;
    border: none !important;
    margin-bottom: 0 !important;
  }
  && .docu-edi-dsedino td,
  && .docu-edi-dsedino th {
    border: none !important;
    padding: 0 3px;
  }
  && .docu-edi-dsedino table td,
  && .docu-edi-dsedino table th {
    border: none !important;
  }
  && .docu-edi-dsedino td:first-child,
  && .docu-edi-dsedino tbody tr td:first-of-type {
    font-weight: bold;
    letter-spacing: 2px;
    text-align: center;
    width: 80px;
  }
  && .docu-edi-dsedino td:nth-child(2),
  && .docu-edi-dsedino tbody tr td:nth-of-type(2) {
    min-width: 100px;
  }
  && .docu-edi-dsedino .dsEdino {
    margin: 0;
  }

  && .docu-edi-name {
    font-size: 24pt;
    font-weight: bold;
    font-family: Arial, sans-serif;
    padding: 12pt;
    text-align: center;
  }

  td.dsHtml.ociTd {
    /* padding: 0; */
    margin: 0;
    letter-spacing: -0.7px;
  }
  td.dsHtml.ociTitleH {
    width: 80px;
  }
  td.dsHtml.ociTitleD {
    width: 540px;
  }

  && td.dsHtml.ociTd[style*="width:80px"] {
    width: 90px !important;
  }

  &&
    .erpHtml
    div[style*="width:720px; height:115px; margin-top:15px; margin-bottom: 15px;"] {
    margin-top: 0 !important;
    height: auto !important;
  }
  && .erpHtml div[style*="width:720px; height:110px;"] {
    height: auto !important;
  }
  .erpHtml td {
    word-break: break-all;
    b {
      letter-spacing: -2px;
    }
  }
  .tbl-edi-header
    td[style*="border-color: initial; width: 230px; border-width: 1px;"] {
    width: 250px !important;
  }

  .border {
    border: 1px solid #dee2e6 !important;
  }

  /* docData.docContent 안에 .dsHtml.ociTable 등 본문 테이블 스타일이 있으므로 뷰어에서는 해당 스타일을 주지 않음 */
  && .editorEdiView .erpHtml {
    /* margin-top: 10px; */
    width: 100%;
    overflow-wrap: break-word;
  }
  && .editorEdiView .erpHtml table {
    border-collapse: collapse;
  }
  @media (max-width: 1024px) {
    && .editorEdiView .erpHtml {
      overflow-x: auto !important;
    }
    && .editorEdiView .erpHtml table {
      max-width: 100% !important;
    }
  }
  && .editorEdiView .erpHtml td[data-noidx]:not([data-noidx="0"]) {
    font-weight: bold;
    cursor: pointer;
  }
  && .editorEdiView .erpHtml td[data-noidx]:hover {
    text-decoration: underline;
  }

  && .ociTable {
    width: 720px;
    padding-top: 10px;
    /* border: 1px solid #000; */
  }

  table[style*="style=font-size: 9pt;"] {
    width: auto !important;
  }

  && .tblBase {
    width: 100%;
    border-collapse: collapse;
    border: 1px solid #000;
  }
  && .tblBase th,
  && .tblBase td {
    padding: 3px;
    border: 1px solid #000;
  }
  && .tblBase th {
    background-color: #e0e0e0;
  }
  && .tbl_base {
    width: 100%;
  }
  && .tbl_base td,
  && .tbl_base th {
    padding: 3px;
  }
  && .ckTbl {
    width: 100%;
    border: 1px solid #000;
    border-collapse: collapse;
  }
  && .ckTbl td,
  && .ckTbl th {
    border: 1px solid #000;
    padding: 5px;
  }

  && table {
    border-collapse: collapse;
    /* width: 100%; */
    margin-bottom: 10px;
  }
  && table:not(.dsHtml) th,
  && table:not(.dsHtml) td {
    /* border: 1px solid #000; */
    /* padding: 5px; */
  }
  && table:not(.dsHtml) th {
    background-color: #e0e0e0;
    font-weight: bold;
  }
  && h1,
  && h2,
  && h3,
  && h4,
  && h5,
  && h6 {
    margin: 0 0 10px 0;
    font-weight: bold;
  }
  && p {
    margin: 0 0 10px 0;
  }

  && .table_base {
    width: 100%;
    border-top: 2px solid #000;
    border-bottom: 1px solid #000;
    font-size: 10pt;
    line-height: 23px;
  }
  && .table_base .borderL {
    border-left: 1px solid #000;
  }
  && .table_base .borderR {
    border-right: 1px solid #000;
  }
  && .table_base tr {
    height: 32px;
  }
  && .table_base th {
    line-height: 150%;
  }
  && .table_base td {
    text-align: left;
    border-top: 1px solid #ccc;
    padding: 3px 10px;
  }
  && .table_base td.view {
    padding: 10px;
  }
  && .compulsory,
  && .compulsoryNone {
    text-align: left;
    color: #333;
    font-weight: bold;
    padding: 5px 10px 5px 22px;
    background-color: #f5f5f5;
    border-right: 1px solid #000;
    border-top: 1px solid #ccc;
  }
  && .compulsory {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 8 8'%3E%3Cpath fill='%23f75c17' d='M4 0l1 2.5L7.5 4 5 5.5 4 8 3 5.5.5 4 3 2.5z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: 10px 12px;
  }
  && .table_bottom td {
    border-bottom: 1px solid #000;
  }

  && .text-ellipsis {
    display: table;
    table-layout: fixed;
    width: 100%;
    white-space: nowrap;
  }
  && .text-ellipsis > * {
    display: table-cell;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  && .viewPortWrap {
    overflow: auto;
  }

  @media print {
    padding: 0;
    border: none;
    box-shadow: none;
    && .editorEdiView {
      margin: 0;
      padding: 1cm;
      border: none;
      box-shadow: none;
    }
  }
`;
