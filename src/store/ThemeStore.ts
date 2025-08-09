import { create } from "zustand";
import { persist } from "zustand/middleware";
type Theme = 'light' | 'dark'
interface ThemeStore {
    theme: Theme;
    toggleTheme: () => void;
}

export const useThemeStore = create<ThemeStore>()(
    persist((set, get) => ({
        // 初始主题检测
        // 确保在非服务端环境下执行（避免 SSR 问题）、检测系统是否处于暗色模式
        theme: typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light",
        toggleTheme: () => {
            // 通过 `get().theme` 获取当前主题，然后计算出新主题（如果当前是亮色则切换为暗色，反之亦然）
            const newTheme: Theme = get().theme === "light" ? "dark" : "light";
            // 确保在客户端环境下操作 DOM
            if (typeof document !== "undefined") {
                document.documentElement.classList.toggle(
                    "dark",
                    newTheme === "dark"
                )
            }
            set({ theme: newTheme })

        },
    }), {
        name: "theme",
        // 持久化配置
        onRehydrateStorage: () => (state) => {
            //  持久化数据加载后的回调，确保刷新页面后主题样式立即生效
            if (state?.theme == "dark") {
                document.documentElement.classList.add("dark")
            } else {
                document.documentElement.classList.remove("dark")
            }
        },
    }) // 每次状态发生变化，zustand都会使用persist中间件更新本地存储中的值（name的值)
)