import React, { useMemo } from "react";
import { Table, Tag, Space, message } from "antd";
import {
  AppDocumentDto,
  AppReceiverDto,
  AppApproverDto,
} from "@app/types/approval";
import { formatDateTime } from "@app/utils/dateUtils";
import styled from "styled-components";
import { FormButton } from "@components/ui/form";
import useApprovalStore from "@app/store/useApprovalStore";

const Container = styled.div`
  margin-top: 20px;
  background: white;
  /* border: 1px solid #e8e8e8;  */
  border-radius: 4px;
  overflow: hidden;

  /* Match ApprovalStatusTable internal styles */
  .ant-table-thead > tr > th {
    background: #f7f7f7;
    padding: 8px;
    font-size: 12px;
  }
  .ant-table-tbody > tr > td {
    padding: 8px;
    font-size: 12px;
  }
`;

const Header = styled.div`
  padding: 10px 0;
  /* background: #fafafa; */
  /* border-bottom: 1px solid #e8e8e8; */
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
  color: #333;
`;

const StatusTag = styled(Tag)`
  margin-left: 8px;
`;

interface Props {
  docData: AppDocumentDto;
  userInfo: any;
  onAssignReceiver?: (receiverId: string) => void;
  onReturnReceiver?: (receiverId: string) => void;
}

const ReceiverApprovalStatus: React.FC<Props> = ({
  docData,
  userInfo,
  onAssignReceiver,
  onReturnReceiver,
}) => {
  // 1. Visibility Check: Only show if Main Approval is Complete.
  // Assuming '3' is Approved/Completed based on common conventions or previous logic.
  // Or check if current statusCode represents 'Approved' or higher.
  // Let's assume >= '3' means Approved/Completed.
  // Also user said "Only relevant receiver dept user sees it"?
  // "수신정보영역은 ... 해당 수신부서 사용자가 조회시 나타나는 영역이야"
  // Ideally, Sender should also see it, but I will follow the prompt strictly if it implies restriction.
  // "Only appears when ... and accessible by receiver dept user".
  // I will add a check: if I am NOT in any receiver dept AND NOT the writer/admin?
  // Let's first implement the "Main Approval Complete" check.

  // Status Code Check:
  // If docData.statusCode < '3', return null. (Assuming 0:Draft, 1:Progress, 2:Progress, 3:Complete)
  // Actually, let's look at approvalTypeOptions or docStatusOptions from store.

  const { positionOptions, approvalTypeOptions, docStatusOptions } =
    useApprovalStore();

  // Check visibility
  // 0: Temp, 1: Progress, 2: Complete, 3: Completed, 4: Reject, 5: Waiting Receiver, 6: Receiver Progress
  const isMainApprovalComplete =
    docData.statusCode && parseInt(docData.statusCode) >= 3;
  const isWaitingForReceiver = docData.statusCode === "5";
  const isReceiverInProgress = docData.statusCode === "6";

  const receiverApprovers = useMemo(() => {
    return (docData.approverList || []).filter((a) => a.approvalGbCode === "S");
  }, [docData.approverList]);

  // Also check if there IS a receiver list OR if it is Status 5/6 with a designated department or approvers
  const hasReceivers = docData.receiverList && docData.receiverList.length > 0;
  const hasReceiverApprovers = receiverApprovers.length > 0;
  const hasReceiveDept = !!docData.receiveDeptCode;

  // Remove isMainApprovalComplete check, just check for existence
  if (
    !hasReceivers &&
    !hasReceiverApprovers &&
    !(isWaitingForReceiver && hasReceiveDept)
  )
    return null;

  const getTypeName = (code: string) => {
    const found = approvalTypeOptions.find(
      (opt) => String(opt.value) === String(code),
    );
    return found ? found.label : code;
  };

  const getPositionName = (code: string) => {
    const found = positionOptions.find(
      (opt) => String(opt.value) === String(code),
    );
    return found ? found.label : code;
  };

  const getDocStatusName = (code: string | undefined) => {
    if (!code) return "-";
    const found = docStatusOptions.find(
      (opt: { value: string; label: string }) =>
        String(opt.value) === String(code),
    );
    return found ? found.label : code;
  };

  const getReceiverStatus = (
    r: AppReceiverDto,
    docStatus: string | undefined,
  ) => {
    return <Tag color="blue">{getDocStatusName(docStatus)}</Tag>;
  };

  // Derived Display Receivers (Real or Virtual)
  const displayReceivers = useMemo(() => {
    if (docData.receiverList && docData.receiverList.length > 0) {
      const seen = new Set();
      return docData.receiverList.filter((r) => {
        const key = r.receiverDeptCode || r.receiverDeptName;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    if (
      (isWaitingForReceiver || isReceiverInProgress) &&
      docData.receiveDeptCode
    ) {
      // Virtual receiver for the department to allow assignment/visibility
      return [
        {
          receiverDeptCode: docData.receiveDeptCode,
          receiverDeptName: docData.receiveDeptName || docData.receiveDeptCode,
          receiverName: "-",
          receiverId: "",
          targetType: "D",
        } as AppReceiverDto,
      ];
    }

    return [];
  }, [
    docData.receiverList,
    docData.receiveDeptCode,
    docData.receiveDeptName,
    isWaitingForReceiver,
    isReceiverInProgress,
  ]);

  return (
    <>
      {displayReceivers.map((r, idx) => {
        const isMyDept = userInfo?.deptCode === r.receiverDeptCode;

        // Show only if I am the receiver user/dept?
        // Request: "해당 수신부서 사용자가 조회시 나타나는 영역이야"
        // If I am NOT the receiver dept, should I see it?
        // The user request is phrasing it as a definition of the area.
        // "This area is ... when receiver dept user views it".
        // It MIGHT imply visibility restriction.
        // BUT, if I am the Writer, I MUST see if they received it.
        // So I will NOT restrict by user, only by Status.

        const deptApprovers = receiverApprovers.filter(
          (a) => a.approverDeptName === r.receiverDeptName,
        );

        let tableData = [];
        if (deptApprovers.length > 0) {
          tableData = deptApprovers.map((a) => ({
            key: a.approverId,
            name: a.approverName,
            deptName: a.approverDeptName,
            position: a.approverPosition,
            type: a.approvalTypeCode || "수신",
            status: a.approvalResultCode,
            approvedAt: a.approvedAt, // Correctly map to approvedAt
            comment: a.comment,
            approvalGbCode: a.approvalGbCode,
            isReceiver: false,
          }));
        } else {
          tableData = [
            {
              key: `recv-${idx}`,
              name: r.receiverName || "-",
              deptName: r.receiverDeptName,
              position: r.receiverPosition, // might need name mapping if it is a code
              type: "수신",
              status: r.isProcessed === "Y" ? "APPROVE" : undefined,
              approvedAt: r.processedAt, // Correctly map to approvedAt/processedAt
              comment: "",
              approvalGbCode: "S",
              isReceiver: true,
              isProcessed: r.isProcessed,
            },
          ];
        }

        // Columns matching ApprovalStatusTable
        const columns = [
          {
            title: "이름",
            dataIndex: "name",
            key: "name",
            width: 80,
          },
          {
            title: "직위",
            dataIndex: "position",
            key: "position",
            width: 80,
            render: (val: string) => getPositionName(val),
          },
          {
            title: "부서",
            dataIndex: "deptName",
            key: "deptName",
            width: 120,
            ellipsis: true,
          },
          {
            title: "유형",
            dataIndex: "type",
            key: "type",
            width: 80,
            render: (val: string) => <Tag>{getTypeName(val)}</Tag>,
          },
          {
            title: "상태",
            key: "status",
            width: 80,
            render: (_: any, record: any) => {
              if (record.status === "APPROVE" || record.status === "1")
                return <Tag color="green">승인</Tag>;
              if (record.status === "REJECT" || record.status === "2")
                return <Tag color="red">반려</Tag>;
              if (record.isReceiver && record.isProcessed === "Y")
                return <Tag color="blue">접수</Tag>;
              return <Tag>대기</Tag>;
            },
          },
          {
            title: "결재시간",
            dataIndex: "approvedAt",
            key: "approvedAt",
            width: 120,
            render: (val: string) => formatDateTime(val),
          },
          {
            title: "결재의견",
            dataIndex: "comment",
            key: "comment",
            ellipsis: true,
          },
        ];

        return (
          <Container key={r.receiverId || idx}>
            <Header>
              <div>
                <span style={{ paddingRight: 10 }}>
                  수신정보 : {r.receiverDeptName}
                </span>
                {getReceiverStatus(r, docData.statusCode)}
              </div>
              <Space>
                {(isMyDept || userInfo?.guid === r.receiverId) && (
                  <>
                    <FormButton
                      className="navy"
                      size="small"
                      onClick={() =>
                        onAssignReceiver && onAssignReceiver(r.receiverId!)
                      }
                    >
                      수신 결재자 지정
                    </FormButton>
                    <FormButton
                      danger
                      size="small"
                      onClick={() =>
                        onReturnReceiver && onReturnReceiver(r.receiverId!)
                      }
                    >
                      회송(수신반려)
                    </FormButton>
                  </>
                )}
              </Space>
            </Header>
            <Table
              columns={columns}
              dataSource={tableData}
              pagination={false}
              size="small"
              rowKey="key"
              bordered={false}
              scroll={{ x: "max-content" }}
            />
          </Container>
        );
      })}
    </>
  );
};

export default ReceiverApprovalStatus;
