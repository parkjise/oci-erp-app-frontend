import React from 'react';
import { Table, Tag } from 'antd';
import { AppApproverDto } from '@app/types/approval';
import { formatDateTime } from "@app/utils/dateUtils";
import styled from 'styled-components';

const Container = styled.div`
  margin-top: 5px;
  background: white;
  border-radius: 4px;
  overflow: hidden;

  .ant-table-thead > tr > th {
    background: #fafafa;
    padding: 8px;
    font-size: 12px;
  }
  .ant-table-tbody > tr > td {
    padding: 8px;
    font-size: 12px;
  }
`;

interface Props {
  approvers: AppApproverDto[];
}

import useApprovalStore from "@app/store/useApprovalStore"; // Import Store

const ApprovalStatusTable: React.FC<Props> = ({ approvers = [] }) => {
  const { positionOptions, approvalTypeOptions } = useApprovalStore(); // Get options

  const getTypeName = (code: string) => {
    const found = approvalTypeOptions.find(opt => String(opt.value) === String(code));
    return found ? found.label : code;
  };

  const columns = [
    {
      title: '이름',
      dataIndex: 'approverName',
      key: 'approverName',
      width: 80,
    },
    {
      title: '직위',
      dataIndex: 'approverPosition',
      key: 'approverPosition',
      width: 80,
      render: (val: string) => {
        const found = positionOptions.find(opt => String(opt.value) === String(val));
        return found ? found.label : val;
      }
    },
    {
      title: '부서',
      dataIndex: 'approverDeptName',
      key: 'approverDeptName',
      width: 120, // Adjusted to 120 to match Receiver hint, though fields differ
      ellipsis: true,
    },
    {
      title: '유형',
      dataIndex: 'approvalTypeCode',
      key: 'approvalTypeCode',
      width: 80,
      render: (val: string) => <Tag>{getTypeName(val)}</Tag>
    },
    {
      title: '상태',
      key: 'status',
      width: 80,
      render: (_: any, record: AppApproverDto) => {
        if (record.approvalResultCode === 'APPROVE' || record.approvalResultCode === '1') return <Tag color="green">승인</Tag>;
        if (record.approvalResultCode === 'REJECT' || record.approvalResultCode === '2') return <Tag color="red">반려</Tag>;
        return <Tag color="default">대기</Tag>;
      }
    },
    {
      title: '결재시간',
      dataIndex: 'approvedAt',
      key: 'approvedAt',
      width: 120,
      render: (val: string) => formatDateTime(val)
    },
    {
      title: '결재의견',
      dataIndex: 'comment',
      key: 'comment',
      ellipsis: true
    }
  ];

  return (
    <Container>
      <Table
        dataSource={approvers}
        columns={columns}
        rowKey="approverId"
        pagination={false}
        size="small"
        bordered={false}
        scroll={{ x: 'max-content' }}
      />
    </Container>
  );
};

export default ApprovalStatusTable;
