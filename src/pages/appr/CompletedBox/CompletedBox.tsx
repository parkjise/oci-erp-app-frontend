import { useTranslation } from "react-i18next";
import CommonApprovalBox from "@app/components/features/appr/ApprovalBox/CommonApprovalBox";

const CompletedBox = () => {
    const { t } = useTranslation();
    return <CommonApprovalBox title={t("승인한 문서")} boxType="COMPLETED" />;
};

export default CompletedBox;
