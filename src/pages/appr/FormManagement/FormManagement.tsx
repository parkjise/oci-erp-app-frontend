import React, { useEffect } from "react";
import { Form } from "antd";
import VerticalSplitLayout from "@components/ui/layout/VerticalSplitLayout/VerticalSplitLayout";
import { SearchForm, FormInput } from "@components/ui/form";
import {
    FormListGrid,
    FormDetailPanel,
} from "@app/components/features/appr/FormManagement";
import { useFormMngStore } from "@app/store/appr/formMngStore";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

const FormManagement: React.FC = () => {
    const { t } = useTranslation();
    const { fetchFormList, fetchCommonCodes } = useFormMngStore();
    const [searchForm] = Form.useForm();

    useEffect(() => {
        fetchFormList();
        fetchCommonCodes();
    }, [fetchFormList, fetchCommonCodes]);

    const handleSearch = (values: Record<string, unknown>) => {
        fetchFormList(values);
    };

    return (
        <>
            <StyledFormManagementContainer>
                <VerticalSplitLayout
                    className="form-management"
                    // filterPanel={
                    //   <SearchForm
                    //     form={searchForm}
                    //     onSearch={handleSearch}
                    //     columnsPerRow={8}
                    //     showExpand={false}
                    //     className="page-layout__filter-panel "
                    //   >
                    //     <div style={{ gridColumn: "span 3" }}>
                    //       <FormInput
                    //         name="formName"
                    //         label={t("양식명")}
                    //         placeholder={t("양식명을 입력하세요")}
                    //         onPressEnter={() => handleSearch(searchForm.getFieldsValue())}
                    //       />
                    //     </div>
                    //   </SearchForm>
                    // }
                    topPanel={<FormListGrid />}
                    bottomPanel={<FormDetailPanel />}
                    topPanelSize="55%"
                />
            </StyledFormManagementContainer>
            <style>
                {`
            .form-management{
              height:100%
        }
          `}
            </style>
        </>
    );
};

const StyledFormManagementContainer = styled.div`
  height: 100%;
  article {
    /* height: 100%; */
  }
`;

export default FormManagement;
