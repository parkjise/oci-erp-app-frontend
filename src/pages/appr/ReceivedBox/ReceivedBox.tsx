import { useTranslation } from "react-i18next";
import CommonApprovalBox from "@app/components/features/appr/ApprovalBox/CommonApprovalBox";

const ReceivedBox = () => {
    const { t } = useTranslation();
    return <CommonApprovalBox title={t("결재 수신함")} boxType="RECEIVED" />;
};

export default ReceivedBox;
