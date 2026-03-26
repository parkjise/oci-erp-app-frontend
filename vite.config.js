var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
/*
 * 프로젝트 명  : ONERP
 * 파일 명     : vite.config.ts
 * 설명        : 전자결재 프론트엔드 빌드 및 Alias 설정
 * 변경이력    :
 * - 2026.01.06 : ckkim (최초 작성)
 * - 2026.02.24 : Review: remoteEntry.js 캐시 방지 헤더 추가
 */
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";
import path from "path";
import fs from "fs";
/**
 * .env.local 파일에서 VITE_ 접두사로 시작하는 환경변수 로드 (frontend-project와 동일 로직)
 */
function loadLocalEnv() {
    var localEnvPath = path.resolve(process.cwd(), ".env.local");
    if (!fs.existsSync(localEnvPath)) {
        return {};
    }
    var localEnv = {};
    var content = fs.readFileSync(localEnvPath, "utf-8");
    for (var _i = 0, _a = content.split("\n"); _i < _a.length; _i++) {
        var line = _a[_i];
        var trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
            continue;
        }
        var equalIndex = trimmed.indexOf("=");
        var key = trimmed.slice(0, equalIndex).trim();
        var value = trimmed
            .slice(equalIndex + 1)
            .trim()
            .replace(/^["']|["']$/g, "");
        if (key.startsWith("VITE_")) {
            localEnv[key] = value;
        }
    }
    return localEnv;
}
export default defineConfig(function (_a) {
    var mode = _a.mode;
    // Load standard Vite env (prioritizes .env.[mode])
    var modeEnv = loadEnv(mode, process.cwd(), "");
    // Load .env.local manually
    var localEnv = loadLocalEnv();
    // MERGE: Force .env.local to override .env.[mode] (frontend-project Pattern)
    var env = __assign(__assign({}, modeEnv), localEnv);
    // Write loaded environment to a file for debugging (persistent verification)
    // try {
    //   fs.writeFileSync(
    //     path.resolve(__dirname, "vite-env-debug.json"),
    //     JSON.stringify(
    //       {
    //         VITE_API_PROXY_TARGET: env.VITE_API_PROXY_TARGET,
    //         MODE: mode,
    //         EffectiveTarget: env.VITE_API_PROXY_TARGET || 'http://localhost:8081'
    //       },
    //       null,
    //       2
    //     )
    //   );
    // } catch (e) {
    //   console.error("Failed to write debug file", e);
    // }
    return {
        plugins: [
            /**
             * remoteEntry.js 전용 캐시 방지 미들웨어 플러그인.
             * Module Federation의 remoteEntry.js는 chunk 해시를 내부 참조하므로,
             * 브라우저가 구버전을 캐싱하면 존재하지 않는 파일을 요청하게 됩니다.
             * 이 플러그인은 remoteEntry.js 요청에 no-cache 헤더를 추가합니다.
             */
            {
                name: "no-cache-remote-entry",
                configureServer: function (server) {
                    server.middlewares.use(function (req, res, next) {
                        var _a;
                        if ((_a = req.url) === null || _a === void 0 ? void 0 : _a.includes("remoteEntry.js")) {
                            res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
                            res.setHeader("Pragma", "no-cache");
                            res.setHeader("Expires", "0");
                        }
                        next();
                    });
                },
                configurePreviewServer: function (server) {
                    server.middlewares.use(function (req, res, next) {
                        var _a;
                        if ((_a = req.url) === null || _a === void 0 ? void 0 : _a.includes("remoteEntry.js")) {
                            res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
                            res.setHeader("Pragma", "no-cache");
                            res.setHeader("Expires", "0");
                        }
                        next();
                    });
                },
            },
            react(),
            federation({
                name: "apprApp",
                filename: "remoteEntry.js",
                // Add Host as Remote to consume shared modules like CodeMng if needed
                remotes: {
                    frontendProject: env.VITE_REMOTE_FRONTEND_PROJECT_URL ||
                        "http://localhost:5173/assets/remoteEntry.js",
                },
                exposes: {
                    "./ApprovalInbox": "./src/pages/appr/ApprovalInbox/ApprovalInbox.tsx",
                    "./FormManagement": "./src/pages/appr/FormManagement/FormManagement.tsx",
                    "./FormLayoutMng": "./src/pages/appr/FormManagement/FormLayoutMng/FormLayoutMngPage.tsx",
                    "./ApprovalBox": "./src/pages/appr/ApprovalBox/ApprovalBox.tsx",
                    "./Inbox": "./src/pages/appr/Inbox/Inbox.tsx", // Added
                    "./ReceivedBox": "./src/pages/appr/ReceivedBox/ReceivedBox.tsx", // Added
                    "./DraftBox": "./src/pages/appr/DraftBox/DraftBox.tsx",
                    "./CompletedBox": "./src/pages/appr/CompletedBox/CompletedBox.tsx",
                    "./ApprovalWrite": "./src/pages/appr/ApprovalWrite/ApprovalWritePage.tsx",
                },
                shared: {
                    react: { singleton: true, eager: true, requiredVersion: false },
                    "react-dom": { singleton: true, eager: true, requiredVersion: false },
                    "react-router-dom": {
                        singleton: true,
                        eager: true,
                        requiredVersion: false,
                    },
                    antd: { singleton: true, eager: true, requiredVersion: false },
                    axios: { singleton: true, eager: true, requiredVersion: false },
                    zustand: { singleton: true, eager: true, requiredVersion: false },
                    "styled-components": {
                        singleton: true,
                        eager: true,
                        requiredVersion: false,
                    },
                    i18next: { singleton: true, eager: true, requiredVersion: false },
                    "react-i18next": {
                        singleton: true,
                        eager: true,
                        requiredVersion: false,
                    },
                    dayjs: { singleton: true, eager: true, requiredVersion: false },
                },
            }),
        ],
        // define, // Custom define not needed with standard loadEnv usually, but kept if distinct usage
        build: {
            target: "esnext",
            minify: false,
            cssCodeSplit: false,
        },
        optimizeDeps: {
            exclude: ["ag-grid-react", "ag-grid-community", "ag-grid-enterprise"],
        },
        server: {
            port: 5174,
            cors: true, // Enable CORS for local dev
            proxy: {
                "/api": {
                    target: env.VITE_API_PROXY_TARGET || "http://localhost:8081",
                    changeOrigin: true,
                    secure: false,
                },
            },
            fs: {
                // Allow serving files from one level up to the project root
                allow: [".."],
            },
        },
        preview: {
            port: 5174,
            host: true,
            strictPort: true,
            cors: true,
            proxy: {
                "/api": {
                    target: env.VITE_API_PROXY_TARGET || "http://localhost:8081",
                    changeOrigin: true,
                    secure: false,
                },
            },
        },
        resolve: {
            dedupe: ["react", "react-dom"],
            alias: {
                // 1. ERP 프로젝트 내부 임포트 호환성을 위한 별칭 설정
                "@": path.resolve(__dirname, "../frontend-project/src"),
                "@apis": path.resolve(__dirname, "../frontend-project/src/apis"),
                "@store": path.resolve(__dirname, "../frontend-project/src/store"),
                "@components": path.resolve(__dirname, "../frontend-project/src/components"),
                "@styles": path.resolve(__dirname, "../frontend-project/src/styles"),
                "@utils": path.resolve(__dirname, "../frontend-project/src/utils"),
                "@hooks": path.resolve(__dirname, "../frontend-project/src/hooks"),
                "@constants": path.resolve(__dirname, "../frontend-project/src/constants"),
                "@config": path.resolve(__dirname, "../frontend-project/src/config"),
                "@assets": path.resolve(__dirname, "../frontend-project/src/assets"),
                "@pages": path.resolve(__dirname, "../frontend-project/src/pages"),
                "@form": path.resolve(__dirname, "../frontend-project/src/components/ui/form"),
                // 2. 신규 프로젝트 자체 소스용 별칭
                "@app": path.resolve(__dirname, "./src"),
                // Resolve self-reference from shared components (Test.tsx)
                "apprApp/ApprovalInbox": path.resolve(__dirname, "./src/pages/appr/ApprovalInbox/ApprovalInbox.tsx"),
                // BREAK DEPENDENCY CHAIN: Mock remotePageModules to prevent picking up frontend-project's federation logic
                "@remotePageModules": path.resolve(__dirname, "./src/mocks/remotePageModules.ts"),
            },
        },
    };
});
