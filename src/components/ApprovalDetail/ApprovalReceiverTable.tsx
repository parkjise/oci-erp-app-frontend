import React from 'react';
import { Table, Tag } from 'antd';
import { AppReceiverDto } from '@app/types/approval';
import styled from 'styled-components';
import { formatDateTime } from "@app/utils/dateUtils";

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
  receivers: AppReceiverDto[];
  referees?: AppReceiverDto[];
}

const ApprovalReceiverTable: React.FC<Props> = ({ receivers = [], referees = [] }) => {
  // Combine lists with a type field
  const data = [
    ...receivers.map(r => ({ ...r, type: '참조' })),
    ...referees.map(r => ({ ...r, type: '열람' }))
  ];

  const columns = [
    {
      title: '구분',
      dataIndex: 'type',
      key: 'type',
      width: 60,
      render: (text: string) => <Tag>{text}</Tag>
    },
    {
      title: '이름',
      dataIndex: 'receiverName',
      key: 'receiverName',
      width: 80,
    },
    {
      title: '직위',
      dataIndex: 'receiverPosition',
      key: 'receiverPosition',
      width: 80,
    },
    {
      title: '부서',
      dataIndex: 'receiverDeptName',
      key: 'receiverDeptName',
      width: 120,
      ellipsis: true,
    },
    {
      title: '조회시간',
      dataIndex: 'processedAt',
      key: 'processedAt',
      width: 120,
      render: (text: string) => formatDateTime(text)
    }
  ];

  const filteredData = data.filter(item => item.receiverName);

  return (
    <Container>
      <Table
        dataSource={filteredData}
        columns={columns}
        rowKey={(record) => record.receiverId || `ref-${record.receiverName}-${Math.random()}`}
        pagination={false}
        size="small"
        bordered={false}
        scroll={{ x: 'max-content' }}
      />
    </Container>
  );
};

export default ApprovalReceiverTable;
