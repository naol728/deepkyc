import Header from '@/components/Header'
import NavBar from '@/components/NavBar'
import React from 'react'
import { Outlet } from 'react-router'

export default function MainLayout() {
    return (
        <div
            className="
                relative
                flex
                h-[100dvh]
                w-full
                flex-col
                overflow-hidden
                bg-background
            "
        >
            {/* HEADER — sticks to top, respects Telegram top safe area */}
            <Header />

            {/* MAIN CONTENT — flexes and scrolls independently */}
            <main
                className="
                    flex-1
                    min-h-0
                    overflow-y-auto
                    overscroll-contain
                    px-3
                    pb-[calc(68px+env(safe-area-inset-bottom)+18px)]
                    [-webkit-overflow-scrolling:touch]
                "
            >
                <Outlet />
            </main>

            <NavBar />
        </div>
    )
}