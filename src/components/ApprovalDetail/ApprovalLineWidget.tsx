import React from 'react';
import { Timeline, Tag, Card, Popover, Descriptions } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, UserOutlined } from '@ant-design/icons';
import { AppApproverDto } from '@app/types/approval';
import styled from 'styled-components';

const WidgetContainer = styled.div`
  background: white;
  border-radius: 8px;
  margin-bottom: 20px;
`;

const ApprovedIcon = <CheckCircleOutlined style={{ color: 'green', fontSize: '16px' }} />;
const PendingIcon = <ClockCircleOutlined style={{ color: 'orange', fontSize: '16px' }} />;
const RejectedIcon = <CloseCircleOutlined style={{ color: 'red', fontSize: '16px' }} />;

interface Props {
  approvers: AppApproverDto[];
}

const ApprovalLineWidget: React.FC<Props> = ({ approvers = [] }) => {
  // Sort by order just in case
  const sortedApprovers = [...approvers].sort((a, b) => (a.approverOrder || 0) - (b.approverOrder || 0));

  return (
    <WidgetContainer>
      <Card title="결재 현황" size="small" bordered={false} bodyStyle={{ padding: '20px 24px 0 24px' }}>
        <Timeline>
          {sortedApprovers.map((mgr) => {
            let color = 'gray';
            let icon = <UserOutlined />;
            let statusText = '대기';

            if (mgr.approvalResultCode === 'APPROVE') {
              color = 'green';
              icon = ApprovedIcon;
              statusText = '승인';
            } else if (mgr.approvalResultCode === 'REJECT') {
              color = 'red';
              icon = RejectedIcon;
              statusText = '반려';
            } else if (mgr.approvalResultCode === 'PENDING' || !mgr.approvalResultCode) {
              color = 'blue';
              icon = PendingIcon;
              statusText = '대기';
            }

            const popoverContent = (
              <Descriptions size="small" column={1} bordered>
                 <Descriptions.Item label="부서">{mgr.approverDeptName}</Descriptions.Item>
                 <Descriptions.Item label="직급">{mgr.approverPosition}</Descriptions.Item>
                 <Descriptions.Item label="일시">{mgr.updatedAt || '-'}</Descriptions.Item>
                 <Descriptions.Item label="의견">{mgr.comment || '-'}</Descriptions.Item>
              </Descriptions>
            );

            return (
              <Timeline.Item key={mgr.approverId} color={color} dot={icon}>
                <Popover content={popoverContent} title={mgr.approverName}>
                  <div style={{ cursor: 'pointer' }}>
                    <strong>{mgr.approverName}</strong> 
                    <span style={{ fontSize: '12px', color: '#888', marginLeft: '5px' }}>{mgr.approverDeptName}</span>
                    <div style={{ marginTop: '4px' }}>
                      <Tag color={color}>{statusText}</Tag> 
                      <span style={{ fontSize: '11px', color: '#aaa' }}>{mgr.updatedAt?.substring(5, 16)}</span>
                    </div>
                  </div>
                </Popover>
              </Timeline.Item>
            );
          })}
        </Timeline>
      </Card>
    </WidgetContainer>
  );
};

export default ApprovalLineWidget;
