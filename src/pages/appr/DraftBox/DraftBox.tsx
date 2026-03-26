import { useTranslation } from "react-i18next";
import CommonApprovalBox from "@app/components/features/appr/ApprovalBox/CommonApprovalBox";

const DraftBox = () => {
    const { t } = useTranslation();
    return <CommonApprovalBox title={t("기안 문서")} boxType="DRAFT" />;
};

export default DraftBox;
