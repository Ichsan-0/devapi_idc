import Header from "@/Components/SupervisorKPM/SuperviosrPPL/Header/Header";
import Sidebar from "@/Components/SupervisorKPM/SuperviosrPPL/Sidebar/Sidebar";
import React, { useState } from "react";

const SupervisorPPLLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="dark:bg-boxdark-2 dark:text-bodydark font-satoshi">
            {/* <!-- ===== Page Wrapper Start ===== --> */}
            <div className="flex h-screen overflow-hidden">
                {/* <!-- ===== Sidebar Start ===== --> */}
                <Sidebar
                    sidebarOpen={sidebarOpen}
                    setSidebarOpen={setSidebarOpen}
                />
                {/* <!-- ===== Sidebar End ===== --> */}

                {/* <!-- ===== Content Area Start ===== --> */}
                <div className="relative flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
                    {/* <!-- ===== Header Start ===== --> */}
                    <Header
                        sidebarOpen={sidebarOpen}
                        setSidebarOpen={setSidebarOpen}
                    />
                    {/* <!-- ===== Header End ===== --> */}

                    <main className="flex-grow">
                        <div className="mx-auto max-w-screen-xl p-4 md:p-6 2xl:p-10">
                            {children}
                        </div>
                    </main>
                    <footer className="flex bg-white dark:bg-gray-800 p-5 justify-center items-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
                        Copyright © 2024 PT. EduTestMarket
                    </footer>
                    {/* <!-- ===== Main Content End ===== --> */}
                </div>
                {/* <!-- ===== Content Area End ===== --> */}
            </div>
            {/* <!-- ===== Page Wrapper End ===== --> */}
        </div>
    );
};

export default SupervisorPPLLayout;
