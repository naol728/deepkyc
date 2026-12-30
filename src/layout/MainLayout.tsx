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
                min-h-[100dvh]
                flex-col
                overflow-x-hidden
                bg-background
            "
        >
            {/* HEADER — sticks to top, respects Telegram top safe area */}
            <Header />

            {/* MAIN CONTENT — scrolls, padded for header + bottom nav */}
            <main
                className="
                    flex-1
                    overflow-y-auto
                    overscroll-contain
                    px-3
                    pb-[calc(68px+env(safe-area-inset-bottom)+18px)]
                "
            >
                <Outlet />
            </main>

            <NavBar />
        </div>
    )
}