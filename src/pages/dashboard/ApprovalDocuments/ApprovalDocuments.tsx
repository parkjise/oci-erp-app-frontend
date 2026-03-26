import * as S from "./ApprovalDocuments.styles";
import { listDatas } from "./Data";

const ApprovalDocuments = () => {
  return (
    <S.Container className="approval-documents">
      <S.TabNav
        className="approval-documents__tab-nav"
        aria-label="전자결재 문서함 탭 메뉴"
      >
        <S.TabList className="approval-documents__tab-list">
          <S.TabItem className="approval-documents__tab-item">
            <S.TabButton
              type="button"
              className="approval-documents__tab-button approval-documents__tab-button--active"
              aria-current="page"
            >
              All
            </S.TabButton>
          </S.TabItem>

          <S.TabItem className="approval-documents__tab-item">
            <S.TabButton
              type="button"
              className="approval-documents__tab-button"
            >
              결재할 문서
            </S.TabButton>
          </S.TabItem>

          <S.TabItem className="approval-documents__tab-item">
            <S.TabButton
              type="button"
              className="approval-documents__tab-button"
            >
              부서 문서함
            </S.TabButton>
          </S.TabItem>

          <S.TabItem className="approval-documents__tab-item">
            <S.TabButton
              type="button"
              className="approval-documents__tab-button"
            >
              수신 문서함
            </S.TabButton>
          </S.TabItem>

          <S.TabItem className="approval-documents__tab-item">
            <S.TabButton
              type="button"
              className="approval-documents__tab-button"
            >
              참조 문서함
            </S.TabButton>
          </S.TabItem>
        </S.TabList>
      </S.TabNav>
      <S.Content className="approval-documents__content">
        <S.DocumentList className="approval-documents__list">
          {listDatas.map((list) => (
            <S.DocumentItem className="approval-documents__item">
              <S.DocumentCard className="approval-documents__card">
                <S.DocumentHeader className="approval-documents__card-header">
                  <S.AuthorInfo className="approval-documents__author">
                    <S.Department className="approval-documents__department">
                      {list.team}
                    </S.Department>
                    <S.AuthorName className="approval-documents__author-name">
                      {list.name}
                    </S.AuthorName>
                  </S.AuthorInfo>
                  <S.DateText
                    className="approval-documents__date"
                    dateTime="2025-10-31"
                  >
                    {list.date}
                  </S.DateText>
                </S.DocumentHeader>

                <S.DocumentTitle className="approval-documents__document-title">
                  <a href="#">{list.title}</a>
                </S.DocumentTitle>

                <S.MetaList className="approval-documents__meta">
                  <S.MetaItem
                    className={`approval-documents__meta-item approval-documents__meta-item--${list.class}`}
                  >
                    {list.status}
                  </S.MetaItem>
                  <S.MetaItem className="approval-documents__meta-item approval-documents__meta-item--type">
                    <span className="approval-documents__meta-item--icon">
                      <i className="ri-bill-line"></i>
                    </span>
                    {list.type}
                  </S.MetaItem>
                </S.MetaList>
              </S.DocumentCard>
            </S.DocumentItem>
          ))}
        </S.DocumentList>
      </S.Content>
    </S.Container>
  );
};

export default ApprovalDocuments;
