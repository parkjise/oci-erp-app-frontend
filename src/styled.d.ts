import "styled-components";
import type { AppThemeWithCurrent } from "@/theme";

declare module "styled-components" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends AppThemeWithCurrent {}
}
