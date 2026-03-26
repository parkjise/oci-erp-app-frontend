import Title from "../Title/Title";
import * as S from "./Notification.styles";

const statusData = [
  {
    id: 1,
    title: "(문서이름)문서가 반려되었습니다반려되었습니다",
    variant: "반려",
    time: "5분전",
    class: "rejected",
  },
  {
    id: 2,
    variant: "완료",
    title: "(문서이름)결재가 요청되었습니다",
    time: "1시간전",
    class: "completed",
  },
  {
    id: 3,
    variant: "승인",
    title: "(문서이름)문서가 최종승인되었습니다",
    time: "2시간전",
    class: "completed",
  },
  ,
];

const Notification = () => {
  return (
    <S.NotificationSection className="approval-notification">
      <Title text="결재 알림">
        <span className="approval-notification__summary">
          오늘 처리할 문서가
          <span className="approval-notification__summary-number">3</span>건
          있습니다
        </span>
      </Title>

      <S.NotificationList className="approval-notification__list">
        {statusData.map((item) => (
          <S.NotificationItem className="approval-notification__item approval-documents__meta">
            <span
              className={`approval-notification__status approval-documents__meta approval-documents__meta-item--${item?.class}`}
            >
              {item?.variant}
            </span>
            <div className="approval-notification__content">
              <p className="approval-notification__text">{item?.title}</p>
              <span className="approval-notification__time">{item?.time}</span>
            </div>
          </S.NotificationItem>
        ))}
      </S.NotificationList>
    </S.NotificationSection>
  );
};

export default Notification;
