import React from 'react';
import styled from 'styled-components';
import { AppApproverDto } from '@app/types/approval';
import { formatDate } from "@app/utils/dateUtils";

const Container = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
  gap: 5px;
`;

const StampBox = styled.div`
  border: 1px solid #ccc;
  width: 80px;
  text-align: center;
  background: white;
  
  .position {
    background: #f5f5f5;
    font-size: 11px;
    padding: 2px 0;
    border-bottom: 1px solid #ccc;
  }
  
  .signature {
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: bold;
    color: #333;
  }
  
  .date {
    font-size: 10px;
    border-top: 1px solid #ccc;
    padding: 2px 0;
    color: #666;
  }
`;

interface Props {
  approvers: AppApproverDto[];
}

import useApprovalStore from '@app/store/useApprovalStore';

// ... (existing imports)

const ApprovalStamps: React.FC<Props> = ({ approvers = [] }) => {
  const { positionOptions } = useApprovalStore();
  // Filter only approval line (exclude generic notifications if any) & sort
  const lines = [...approvers].sort((a, b) => (a.approverOrder || 0) - (b.approverOrder || 0));

  return (
    <Container className="approval-print-stamps">
      {lines.map((mgr, index) => {
        const isApprove = mgr.approvalResultCode === 'APPROVE' || mgr.approvalResultCode === '1';
        const isReject = mgr.approvalResultCode === 'REJECT' || mgr.approvalResultCode === '2';

        let dateStr = (isApprove) ? formatDate(mgr.approvedAt) : '';
        const positionName = positionOptions.find(opt => String(opt.value) === String(mgr.approverPosition))?.label || mgr.approverPosition || '결재자';

        return (
          <StampBox key={mgr.approverId || index}>
            <div className="position">{positionName}</div>
            <div className="signature">
              {isApprove ? (
                <span style={{ color: 'blue' }}>{mgr.approverName}</span>
              ) : isReject ? (
                <span style={{ color: 'red' }}></span>
              ) : (
                <span style={{ color: '#ddd' }}></span>
              )}
            </div>
            <div className="date">{dateStr === '-' ? '' : dateStr}</div>
          </StampBox>
        );
      })}
    </Container>
  );
};

export default ApprovalStamps;
