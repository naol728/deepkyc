import { NavLink, useLocation } from "react-router"
import { Home, ScanFace, Sparkles, Camera } from "lucide-react"

import { cn } from "@/lib/utils"

const items = [
    { to: "/", label: "Home", icon: Home },
    { to: "/deepfake", label: "Deepfake", icon: ScanFace },
    { to: "/selfiecreator", label: "Selfie", icon: Sparkles },
    { to: "/cameraem", label: "Camera", icon: Camera },
]

// Same spring-like curve for everything, so the parts move together
const spring = "duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"

export default function NavBar() {
    const { pathname } = useLocation()
    const activeIndex = items.findIndex(({ to }) =>
        to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`)
    )

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom)+8px)]">
            <nav
                aria-label="Main navigation"
                className="pointer-events-auto relative flex h-16 w-full max-w-[390px] rounded-[22px] border border-border/60 bg-card/90 shadow-[0_10px_35px_-10px_rgba(0,0,0,0.45)] backdrop-blur-xl animate-in fade-in slide-in-from-bottom-8 duration-500"
            >
                {/* SLIDING BUBBLE */}
                {activeIndex >= 0 && (
                    <div
                        aria-hidden="true"
                        className={cn("pointer-events-none absolute inset-y-0 left-0 w-1/4 transition-transform", spring)}
                        style={{ transform: `translateX(${activeIndex * 100}%)` }}
                    >
                        <div className="absolute -top-5 left-1/2 h-[52px] w-[52px] -translate-x-1/2">
                            {/* one ripple each time the tab changes */}
                            <span
                                key={activeIndex}
                                className="absolute inset-0 rounded-full bg-primary/50 animate-ping [animation-fill-mode:forwards] [animation-iteration-count:1] motion-reduce:hidden"
                            />
                            <span className="absolute inset-0 rounded-full border-4 border-background bg-gradient-to-br from-primary to-primary/70 shadow-[0_8px_20px_-6px_hsl(var(--primary))]" />
                        </div>
                        {/* glowing line under the active tab */}
                        <span className="absolute bottom-1 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_8px_2px_hsl(var(--primary)/0.6)]" />
                    </div>
                )}

                {items.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === "/"}
                        onClick={() => navigator.vibrate?.(10)}
                        className="group relative z-10 h-full min-w-0 flex-1 select-none rounded-[22px] outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        {({ isActive }) => (
                            <>
                                <span
                                    className={cn(
                                        "absolute left-1/2 top-3 flex h-6 w-6 -translate-x-1/2 items-center justify-center transition-all group-active:scale-75",
                                        spring,
                                        isActive
                                            ? "-translate-y-[18px] scale-110 text-primary-foreground"
                                            : "text-muted-foreground group-hover:-translate-y-0.5 group-hover:text-foreground"
                                    )}
                                >
                                    <Icon className="h-[21px] w-[21px]" strokeWidth={2.3} />
                                </span>
                                <span
                                    className={cn(
                                        "absolute inset-x-0 bottom-2.5 truncate px-0.5 text-center text-[10px] leading-none transition-all duration-300",
                                        isActive
                                            ? "font-semibold text-foreground"
                                            : "font-medium text-muted-foreground"
                                    )}
                                >
                                    {label}
                                </span>
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>
        </div>
    )
}