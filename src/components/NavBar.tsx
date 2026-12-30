/* eslint-disable */

import { NavLink } from "react-router"
import {
    FileText,
    ScanFace,
    Home,
    Camera,
    Sparkles,
} from "lucide-react"

import { cn } from "@/lib/utils"

const items = [
    { to: "/", label: "Home", icon: Home, isCenter: true },
    { to: "/deepfake", label: "Deepfake", icon: ScanFace },
    { to: "/selfiecreator", label: "Selfie", icon: Sparkles },
    { to: "/cameraem", label: "Camera", icon: Camera },
]

export default function NavBar() {
    return (
        <div
            className="
                fixed
                inset-x-0
                bottom-0
                z-50
                flex
                justify-center
                px-1.5
                pb-[calc(env(safe-area-inset-bottom)+6px)]
                pointer-events-none
            "
        >
            <nav
                className="
                    pointer-events-auto
                    relative
                    flex
                    h-[64px]
                    w-full
                    max-w-[390px]
                    items-center
                    rounded-[22px]
                    border
                    border-border/60
                    bg-card/95
                    px-1
                    shadow-lg
                    backdrop-blur-xl
                "
            >
                {items.map(({ to, label, icon: Icon, isCenter }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === "/"}
                        className={cn(
                            "h-full min-w-0 flex-1",
                            isCenter && "relative"
                        )}
                    >
                        {({ isActive }) => (
                            <div
                                className={cn(
                                    "group relative flex h-full w-full cursor-pointer select-none flex-col items-center justify-center",
                                    isCenter ? "gap-0" : "gap-1"
                                )}
                            >
                                {isCenter ? (
                                    /* ---------- CENTER HOME BUTTON ---------- */
                                    <div
                                        className={cn(
                                            "relative -mt-6 flex h-[52px] w-[52px] items-center justify-center rounded-full border shadow-lg transition-all duration-300 active:scale-90",
                                            isActive
                                                ? "border-primary/40 bg-primary text-primary-foreground scale-105"
                                                : "border-border/60 bg-card text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        <Icon
                                            className="h-[22px] w-[22px] transition-transform duration-300 group-active:scale-90"
                                            strokeWidth={2.4}
                                        />
                                        {isActive && (
                                            <span className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
                                        )}
                                    </div>
                                ) : (
                                    /* ---------- SIDE ITEMS ---------- */
                                    <>
                                        <div
                                            className={cn(
                                                "flex items-center justify-center transition-all duration-200 group-active:scale-90",
                                                isActive
                                                    ? "text-foreground scale-110"
                                                    : "text-muted-foreground"
                                            )}
                                        >
                                            <Icon
                                                className="h-[20px] w-[20px] transition-transform duration-200"
                                                strokeWidth={2.4}
                                            />
                                        </div>

                                        <span
                                            className={cn(
                                                "max-w-full truncate px-0.5 text-[9px] leading-none transition-colors",
                                                isActive
                                                    ? "font-semibold text-foreground"
                                                    : "font-medium text-muted-foreground"
                                            )}
                                        >
                                            {label}
                                        </span>

                                        {isActive && (
                                            <div
                                                className="
                                                    absolute
                                                    bottom-1
                                                    h-0.5
                                                    w-4
                                                    rounded-full
                                                    bg-primary
                                                    animate-in fade-in zoom-in-75 duration-200
                                                "
                                            />
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                    </NavLink>
                ))}
            </nav>
        </div>
    )
}