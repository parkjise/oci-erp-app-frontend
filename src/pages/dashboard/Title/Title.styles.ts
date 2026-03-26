import styled from "styled-components";
import * as mixins from "@/styles/mixins";
export const SectionTitle = styled.h3`
  ${mixins.text("18px")}
  color: ${({ theme }) => theme.colors.neutral[900]};
`;
