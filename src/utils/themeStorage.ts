/**
 * Host(frontend-project)의 Zustand persist 테마 저장소(theme-storage)를
 * 로컬 스토리지에서 읽어 currentTheme, isLightMode를 반환합니다.
 * Remote(appr) 단독 실행 시 또는 저장값이 없을 때는 기본값을 사용합니다.
 */
import type { ThemeColor } from "@store/com/theme";

const THEME_STORAGE_KEY = "theme-storage";

const VALID_THEMES = new Set<ThemeColor>([
  "red",
  "blue",
  "green",
  "purple",
  "orange",
  "yellow",
  "teal",
  "navy",
]);

export interface ThemeStorageState {
  currentTheme: ThemeColor;
  isLightMode: boolean;
}

const DEFAULT_STATE: ThemeStorageState = Object.freeze({
  currentTheme: "navy",
  isLightMode: false,
});

function isValidTheme(value: unknown): value is ThemeColor {
  return typeof value === "string" && VALID_THEMES.has(value as ThemeColor);
}

interface PersistedState {
  state?: { currentTheme?: unknown; isLightMode?: boolean };
  version?: number;
}

export function getThemeFromStorage(): ThemeStorageState {
  if (typeof window === "undefined") return DEFAULT_STATE;

  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    const state = raw ? (JSON.parse(raw) as PersistedState)?.state : undefined;
    if (!state) return DEFAULT_STATE;

    return {
      currentTheme: isValidTheme(state.currentTheme)
        ? state.currentTheme
        : DEFAULT_STATE.currentTheme,
      isLightMode:
        typeof state.isLightMode === "boolean"
          ? state.isLightMode
          : DEFAULT_STATE.isLightMode,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const URL_PARAM_THEME = "theme";
const URL_PARAM_LIGHT_MODE = "isLightMode";

/**
 * URL 쿼리(theme, isLightMode)를 우선 사용하고, 없으면 로컬 스토리지를 사용합니다.
 * Host(5173)에서 Remote(5174) 팝업을 열 때 origin이 달라 localStorage가 공유되지 않으므로,
 * Host가 팝업 URL에 테마 파라미터를 붙여 주면 동일 테마가 적용됩니다.
 */
export function getThemeFromStorageOrUrl(): ThemeStorageState {
  if (typeof window === "undefined") return DEFAULT_STATE;

  try {
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get(URL_PARAM_THEME);
    const lightModeParam = params.get(URL_PARAM_LIGHT_MODE);

    if (isValidTheme(themeParam)) {
      const isLightMode =
        lightModeParam === "true"
          ? true
          : lightModeParam === "false"
          ? false
          : DEFAULT_STATE.isLightMode;
      return { currentTheme: themeParam, isLightMode };
    }
  } catch {
    // ignore invalid URL params
  }

  return getThemeFromStorage();
}
