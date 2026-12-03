import SideBar from "../commonComponent/SideBar"
import PanelHeader from "../commonComponent/PanelHeader"
import { Outlet } from 'react-router-dom'


const TheatreOwnerMain = () => {
    return (

        <div className="flex items-start min-h-screen bg-[var(--color-primary-bg)]">
            <SideBar />

            <div className="flex-1 min-w-0 flex flex-col">
                <PanelHeader />

                <main className="flex-1 p-6 overflow-x-auto">
                    <Outlet />
                </main>
            </div>

        </div>
    )
}

export default TheatreOwnerMain
