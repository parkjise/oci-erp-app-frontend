import React, { Suspense } from 'react';
import MainLayout from '@app/layouts/MainLayout';
import styled from 'styled-components';

// @ts-ignore
const RemoteCodeMng = React.lazy(() => import('frontendProject/CodeMng'));

const RemoteWrapper = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0; /* Crucial for nested flex scrolling */
  padding: 20px;
  overflow: hidden; 

  /* Root of the Remote Component */
  & > * {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  /* Override Remote Component Styles */
  .page-layout {
    flex: 1 !important;
    height: 100% !important; /* Force full height */
    width: 100% !important;
    padding: 0 !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important; /* Prevent layout overflow */
    
    /* Ensure Grid Card fills remaining space properly */
    .page-card--grid {
        flex: 1 !important;
        height: 100% !important; /* Force full height */
        min-height: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important; /* Ensure grid stays within bounds */
    }
  }
`;

const RemoteCodeMngPage = () => {
  return (
    <MainLayout>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, overflow: 'hidden' }}>
        <div style={{ padding: '15px 20px', background: '#fff', borderBottom: '1px solid #eee', flexShrink: 0 }}>
          <h2 style={{ margin: 0, fontSize: '18px' }}>System Management &gt; Common Code (Remote)</h2>
        </div>
        <RemoteWrapper>
          <Suspense fallback={<div style={{ padding: 20 }}>Loading Remote Component...</div>}>
             <RemoteCodeMng />
          </Suspense>
        </RemoteWrapper>
      </div>
    </MainLayout>
  );
};

export default RemoteCodeMngPage;
