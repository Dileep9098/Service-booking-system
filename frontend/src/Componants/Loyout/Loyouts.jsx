import React from 'react'

import { Outlet } from 'react-router-dom'
import TopNav from './TopNav'
import Footer from './Footer'
import LocationModal from './LocationModal'

export default function Loyout() {

    return (
        <>
            <TopNav />
            <main id="top">
                <Outlet />
                <LocationModal/>

            </main>

            <Footer />




        </>
    )
}
