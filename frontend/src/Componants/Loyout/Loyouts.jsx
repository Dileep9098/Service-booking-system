import React from 'react'

import { Outlet } from 'react-router-dom'
import TopNav from './TopNav'
import Footer from './Footer'

export default function Loyout() {

    return (
        <>
            <TopNav />
            <main id="top">
                <Outlet />

            </main>

            <Footer />




        </>
    )
}
