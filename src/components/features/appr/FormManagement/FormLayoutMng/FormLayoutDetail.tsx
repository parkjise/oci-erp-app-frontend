import React, { useMemo, useCallback } from "react";
import {
    FormInput,
    FormSelect,
    DataForm,
    type TableField,
} from "@components/ui/form";
import { useTranslation } from "react-i18next";
import { useFormLayoutMngStore } from "@app/store/appr/useFormLayoutMngStore";
import { message } from "antd";

// ============================================================================
// Types & Helpers from DetailView pattern
// ============================================================================
type InputComponentType = NonNullable<TableField["inputComponent"]>;

const TextInput: InputComponentType = (props) => (
    <FormInput {...(props as any)} label="" />
);

const NumberInput: InputComponentType = (props) => (
    <FormInput {...(props as any)} label="" type="number" />
);

const SelectInput: InputComponentType = (props) => (
    <FormSelect {...(props as any)} label="" />
);

const createField = ({
    key = "",
    label = "",
    inputComponent,
    inputProps,
    ...restOptions
}: any) => {
    let wrappedComponent = inputComponent;
    if (inputProps && inputComponent) {
        wrappedComponent = (props: any) =>
            React.createElement(inputComponent, { ...props, ...inputProps });
    }

    return {
        key,
        label,
        inputComponent: wrappedComponent,
        ...restOptions,
    };
};

const FormLayoutDetail: React.FC = () => {
    const { t } = useTranslation();
    const { selectedNode, setSelectedNode, saveNode } = useFormLayoutMngStore();

    const handleValuesChange = useCallback(
        (changedValues: any, allValues: any) => {
            const newMcfCodeState = { ...selectedNode, ...allValues };
            setSelectedNode(newMcfCodeState);
        },
        [selectedNode, setSelectedNode]
    );

    const handleSave = useCallback(async () => {
        if (!selectedNode) return;

        // Validate Required Fields based on DTO
        if (!selectedNode.mcfCodeName) {
            message.error(t("코드명(출력명)을 입력하세요."));
            return;
        }

        try {
            await saveNode(selectedNode as any);
            message.success(t("저장되었습니다."));
        } catch (err) {
            console.error(err);
            message.error(t("저장에 실패했습니다."));
        }
    }, [selectedNode, saveNode, t]);

    const initialValues = useMemo(() => {
        if (!selectedNode) return {};
        return {
            ...selectedNode,
            // Add a zero-width space to prevent DataForm's DATE_REGEX /^(\d{4}-\d{2}-\d{2}|\d{8})$/ from parsing 8-digit codes as dates
            mcfCode: selectedNode.mcfCode ? `${selectedNode.mcfCode}\u200B` : "",
            mcfParentCode: selectedNode.mcfParentCode ? `${selectedNode.mcfParentCode}\u200B` : ""
        };
    }, [selectedNode]);

    const tableRows = useMemo(
        () => [
            {
                fields: [
                    createField({
                        key: "mcfCode",
                        label: t("양식 코드"),
                        inputComponent: TextInput,
                        inputProps: { readOnly: true },
                    }),
                    createField({
                        key: "mcfParentCode",
                        label: t("부모 양식 코드"),
                        inputComponent: TextInput,
                        inputProps: { readOnly: true },
                    }),
                ],
            },
            {
                fields: [
                    createField({
                        key: "mcfCodeName",
                        label: t("* 코드명(출력명)"),
                        inputComponent: TextInput,
                    }),
                    createField({
                        key: "mcfCodeId",
                        label: t("코드ID (식별자)"),
                        inputComponent: TextInput,
                    }),
                ],
            },
            {
                fields: [
                    createField({
                        key: "mcfCodeSort",
                        label: t("정렬 순서"),
                        inputComponent: NumberInput,
                        inputProps: { min: 1 },
                    }),
                    createField({
                        key: "mcfUsecode",
                        label: t("사용 여부"),
                        inputComponent: SelectInput,
                        inputProps: {
                            options: [
                                { label: "Y", value: "Y" },
                                { label: "N", value: "N" },
                            ]
                        },
                    }),
                ],
            },
        ],
        [t]
    );

    const actionButtonGroup = useMemo(
        () => ({
            onButtonClick: {
                save: handleSave,
            },
            hideButtons: ["create", "copy", "delete", "edit", "print", "excel"] as any[],
        }),
        [handleSave]
    );

    if (!selectedNode) {
        return <div style={{ padding: 20 }}>{t("트리에서 항목을 선택해주세요.")}</div>;
    }

    return (
        <div style={{ height: "100%", backgroundColor: "#fff" }}>
            <DataForm
                key={selectedNode.mcfCode || "new"}
                className="mcf-detail-form"
                tableRows={tableRows}
                tableData={initialValues}
                onValuesChange={handleValuesChange}
                actionButtonGroup={actionButtonGroup}
                mode="edit"
            />
        </div>
    );
};

export default FormLayoutDetail;
