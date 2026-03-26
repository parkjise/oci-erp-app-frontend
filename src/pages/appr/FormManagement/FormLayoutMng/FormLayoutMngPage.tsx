import React from "react";
import SearchTripleGridLayout from "@components/ui/layout/SearchTripleGridLayout/SearchTripleGridLayout";
import FormLayoutTree from "../../../../components/features/appr/FormManagement/FormLayoutMng/FormLayoutTree";
import FormLayoutDetail from "../../../../components/features/appr/FormManagement/FormLayoutMng/FormLayoutDetail";
import FormLayoutExecution from "../../../../components/features/appr/FormManagement/FormLayoutMng/FormLayoutExecution";

const FormLayoutMngPage: React.FC = () => {
  return (
    <>
      <SearchTripleGridLayout
        leftPanel={<FormLayoutTree />}
        rightTopPanel={<FormLayoutDetail />}
        rightBottomPanel={
          <div style={{ height: "100%", overflow: "hidden" }}>
            <FormLayoutExecution />
          </div>
        }
        leftPanelSize={300}
        rightTopPanelSize="30%"
        rightBottomPanelSize="70%"
        className="page-layout--form-layout-mng"
      />
      <style>{`
      /* Make sure the entire page layout doesn't exceed screen */
      .page-layout--form-layout-mng {
        height: 100%;
        max-height: 100%;
        overflow: hidden;
      }
      
      .page-layout--form-layout-mng .split-layout__panel--bottom-grid > section {
        height: 100%;
        padding: 0;
        overflow: hidden;
      }

      /* Adjust bottom padding of the Detail Form to reduce gap */
      .mcf-detail-form {
        padding-bottom: 0 !important;
      }

      .mcf-detail-form .detail-view__actions {
        margin-bottom: 5px;
      }
      
      .mcf-detail-form table td {
        height: 36px !important;
        padding-block: 0 !important;
        vertical-align: middle;
      }

      .mcf-detail-form .ant-picker,
      .mcf-detail-form .ant-input-number,
      .mcf-detail-form .ant-input,
      .mcf-detail-form .ant-select-selector {
        height: 26px !important;
      }
    `}</style>
    </>
  );
};

export default FormLayoutMngPage;
