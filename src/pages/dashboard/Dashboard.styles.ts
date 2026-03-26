import styled from "styled-components";
import * as mixins from "@/styles/mixins";
export const Container = styled.section`
  position: relative;
  z-index: 11;
  width: 1350px;
  margin: 0 auto;
  @media (max-width: 1650px) {
    width: 100%;
  }
`;
1;
export const Header = styled.header`
  padding: 40px 0 50px 0;
  @media (max-width: 600px) {
    padding: 40px 0 30px 0;
  }
`;

export const Welcome = styled.div`
  ${mixins.flex("center", "flex-start", "row", "20px")}
  @media (max-width: 600px) {
    ${mixins.flex("flex-start", "flex-start", "column", "0px")}
  }
`;

export const Title = styled.h2`
  ${mixins.text("30px")}
  font-weight: 600;
`;

export const Description = styled.span`
  ${mixins.text("16px")}
  font-weight: 300;
`;

export const DashboardSummary = styled.div`
  ${mixins.flex("flex-start", "flex-start", "row", "40px")}
  @media (max-width: 900px) {
    flex-direction: column;
    gap: 20px;
  }
`;
export const DashboardDocuments = styled.div``;
export const BackgroundCircle = styled.div`
  position: fixed;
  left: 50%;
  top: -0px;
  border-radius: 50%;
  transform: translateX(-50%);
  filter: blur(150px);
  width: 1000px;
  height: 1000px;
  aspect-ratio: 1/1;
  z-index: 0;
  pointer-events: none;
  &.red {
    width: 1000px;
    height: 1000px;
    aspect-ratio: 1/1;
    /* background: rgba(241, 237, 245, 0.9); */
    background: linear-gradient(
      180deg,
      rgba(241, 237, 245, 1) 0%,
      rgba(247, 247, 247, 1) 100%
    );
    z-index: 5;
  }
  &.yellow {
    left: 345px;
    bottom: -550px;
    background: linear-gradient(
      180deg,
      rgba(245, 243, 237, 0.8) 0%,
      rgba(247, 247, 247, 0.8) 100%
    );
    filter: blur(75px);
    z-index: 4;
    transform: translateX(0);
  }
  &.blue {
    left: auto;
    top: auto;
    right: 0px;
    bottom: -221px;
    background: linear-gradient(180deg, #edf1f5 0%, #f7f7f7 100%);
    filter: blur(75px);
    z-index: 3;
    transform: translateX(0);
  }
  @media (max-width: 600px) {
    display: none;
  }
`;
