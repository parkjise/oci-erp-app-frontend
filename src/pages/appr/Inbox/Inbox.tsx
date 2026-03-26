import { useTranslation } from "react-i18next";
import CommonApprovalBox from "@app/components/features/appr/ApprovalBox/CommonApprovalBox";

const Inbox = () => {
    const { t } = useTranslation();
    return <CommonApprovalBox title={t("결재할 문서")} boxType="INBOX" enableBatchApprove={true} />;
};

export default Inbox;
