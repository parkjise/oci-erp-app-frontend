import Title from "../Title/Title";
import * as S from "./Voucher.styles";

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
    title: "기안중",
    count: 3,
  },
  {
    id: 3,
    icon: "ri-hourglass-line",
    variant: "pending-approval",
    title: "결재대기",
    count: 4,
  },
  {
    id: 4,
    icon: "ri-checkbox-circle-line",
    variant: "completed",
    title: "완료",
    count: 10,
  },
];

const Voucher = () => {
  return (
    <S.StatusSection className="voucher-status">
      <Title text="나의 전표 현황" />

      <S.StatusList className="voucher-status__list">
        {statusData.map((item) => (
          <S.StatusItem
            key={item.id}
            className={`voucher-status__item voucher-status__item--${item.variant}`}
          >
            <S.StatusCard className="status-card voucher-status__card">
              <dl className="status-card__content voucher-status__content">
                <dt className="status-card__term voucher-status__term">
                  <span
                    className={`status-card__icon status-card__icon--${item.variant} voucher-status__icon`}
                    aria-hidden="true"
                  >
                    <i className={item.icon}></i>
                  </span>
                  <span className="status-card__label voucher-status__label">
                    {item.title}
                  </span>
                </dt>
                <dd className="status-card__count voucher-status__count">
                  {item.count}
                </dd>
              </dl>
            </S.StatusCard>
          </S.StatusItem>
        ))}
      </S.StatusList>
    </S.StatusSection>
  );
};

export default Voucher;
