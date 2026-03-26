import Title from "../Title/Title";
import * as S from "./ErpStatusSection.styles";

const statusData = [
  {
    id: 1,
    icon: "ri-clipboard-line",
    title: "전체",
    count: 20,
    variant: "total",
  },
  {
    id: 2,
    icon: "ri-loader-4-line",
    variant: "progress",
    title: "결재중",
    count: 3,
  },

  {
    id: 3,
    icon: "ri-pause-circle-line",
    variant: "hold",
    title: "완료",
    count: 10,
  },
  {
    id: 4,
    icon: "ri-file-close-line",
    variant: "rejected",
    title: "반려",
    count: 10,
  },
  {
    id: 5,
    icon: "ri-checkbox-circle-line",
    variant: "completed",
    title: "회송",
    count: 10,
  },
  {
    id: 6,
    icon: "ri-hourglass-line",
    variant: "pending-approval",
    title: "취소",
    count: 4,
  },
];

const StatusSection = () => {
  return (
    <S.StatusSection className="status-section">
      <Title text="ERP 결재현황" />

      <S.StatusList className="status-section__list">
        {statusData.map((item) => (
          <S.StatusItem
            key={item.id}
            className={`status-section__item status-section__item--${item.variant}`}
          >
            <S.StatusCard className="status-card">
              <dl className="status-card__content">
                <dt className="status-card__term">
                  <span
                    className={`status-card__icon status-card__icon--${item.variant}`}
                    aria-hidden="true"
                  >
                    <i className={item.icon}></i>
                  </span>
                  <span className="status-card__label">{item.title}</span>
                </dt>
                <dd className="status-card__description">
                  <span className="status-card__count">{item.count}</span>
                </dd>
              </dl>
            </S.StatusCard>
          </S.StatusItem>
        ))}
      </S.StatusList>
    </S.StatusSection>
  );
};

export default StatusSection;
