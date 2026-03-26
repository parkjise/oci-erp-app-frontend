import { ReactNode } from "react";
import { SectionTitle } from "./Title.styles";
type textProps = {
  text: string;
  children?: ReactNode;
};
const Title = ({ text, children }: textProps) => {
  return (
    <SectionTitle className="status-section__title">
      {text}
      {children}
    </SectionTitle>
  );
};

export default Title;
