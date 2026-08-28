import React from "react";
import { Head, router } from "@inertiajs/react";
import { Alert, AlertTitle, Button, Chip } from "@mui/material";

import { useState } from "react";
import { useEffect } from "react";
import { ThreeDot } from "react-loading-indicators";
import { useRef } from "react";
import axios from "axios";
import SupervisorPPLLayout from "@/Layouts/SupervisorKPM/ClassroomPPL/SupervisorPPLLayout";
import SekolahProvider, { SekolahContext } from "@/Context/SekolahContext";
import { useContext } from "react";
import { MdOpenInNew } from "react-icons/md";
import { IoArrowBack } from "react-icons/io5";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import { Link } from "@inertiajs/react";

const ListMahasiswaContent = ({
    daftarmahasiswa,
    message,
    base_url,
    flash,
    data_opt,
    data,
}) => {
    const [openDialog, setOpenDialog] = useState(false);
    const [idObjToDelete, setIdObjToDelete] = useState(null);
    const [notify, setNotify] = useState(flash.message !== null ? true : false);
    const [notifyStatus, setNotifyStatus] = useState("default");
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const dropdownRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [dataMahasiswa, setDataMahasiswa] = useState([]);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const { searchKey } = useContext(SekolahContext);
    const [visiblePages, setVisiblePages] = useState([]);
    const [prevPage, setPrevPage] = useState(null);

    const getVisiblePages = (page, dataRuang) => {
        let totalPages = Math.ceil(dataRuang.total / dataRuang?.data?.length);

        const vvisiblePages = [];
        if (totalPages <= 5) {
            for (let i = 1; i <= totalPages; i++) {
                vvisiblePages.push(i);
            }
        } else {
            vvisiblePages.push(1);

            if (page > 4) vvisiblePages.push("...");

            for (
                let i = Math.max(2, page - 1);
                i <= Math.min(totalPages - 1, page + 1);
                i++
            ) {
                vvisiblePages.push(i);
            }

            if (page < totalPages - 3) vvisiblePages.push("...");

            vvisiblePages.push(totalPages);
        }
        setVisiblePages(vvisiblePages);
    };

    const fetchData = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(
                `${base_url}/api/classroom/supervisor-ppl/mahasiswa?search_key=${searchKey}&id_sekolah=${data.id_sekolah}`
            );
            if (response?.data.success === true) {
                setDataMahasiswa(response.data.data);
            }
            console.log(response);
        } catch (err) {
            console.log(err);
            setError(err.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const deleteRecords = async (id) => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.post(
                `${base_url}/api/operator-sekolah/data/kepsek-pamong/delete/${id}`
            );
            fetchData();
            console.log(response);
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [searchKey]);

    useEffect(() => {
        if (currentPage !== prevPage || message !== null) {
            fetchData(); // Only fetch if currentPage is different from prevPage
            setPrevPage(currentPage); // Update prevPage
        }
    }, [currentPage, prevPage]);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= lastPage) {
            setCurrentPage(page);
        }
    };

    const toggleDropdown = (id) => {
        setDropdownOpen((prevOpen) => (prevOpen === id ? null : id));
    };

    // Handle clicks outside the dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setDropdownOpen(null);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const onDialogClose = () => {
        setOpenDialog(false);
        setIdObjToDelete(null);
    };

    const handleConfirmClick = (e) => {
        e.preventDefault();
        onDialogClose();
    };

    useEffect(() => {
        if (flash.message) {
            console.log("notify");
            if (flash.message.success) {
                setNotifyStatus("success");
            } else {
                setNotifyStatus("error");
            }
        }
        setNotify(true);
    }, [flash.message]);

    const handleCloseNotify = (event, reason) => {
        if (reason === "clickaway") {
            return;
        }
        setNotify(false);
    };

    return (
        <SupervisorPPLLayout>
            <Head title="Mahasiswa PPL" />
            <div className="flex flex-col w-full">
                <Link
                    href="/supervisor/classroom/home"
                    className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-4 w-fit group"
                >
                    <IoArrowBack className="group-hover:-translate-x-1 transition-transform" size={20} />
                    <span className="font-medium">Kembali ke Home</span>
                </Link>

                <PageBreadcrumb
                    pageTitle={data.nama_sekolah}
                    home="/supervisor-ppl/classroom"
                />

                <div className="bg-white dark:bg-gray-800 gap-y-2 flex flex-col p-3 relative shadow-md sm:rounded-lg overflow-hidden mt-4">
                    <Alert severity="info">
                        <AlertTitle>Petunjuk</AlertTitle>
                        <ol className="!list-decimal pl-5 space-y-2 text-sm">
                            <li>Isi nilai mahasiswa dengan status belum dinilai</li>
                            <li>Siapkan berkas instrument setiap mahasiswa dalam format file pdf, dengan ukuran maksimal 500kb</li>
                        </ol>
                    </Alert>

                    <p className="text-red-500 text-sm">{error}</p>
                    
                    <div className="relative overflow-x-auto min-h-50 py-3">
                        {loading && (
                            <div className="absolute z-10 w-full h-full flex items-center justify-center bg-white/70">
                                <ThreeDot color="#4F61E3" size="medium" />
                            </div>
                        )}

                        <table className="w-full relative text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="px-4 py-3">No</th>
                                    <th scope="col" className="px-4 py-3">Nama</th>
                                    <th scope="col" className="px-4 py-3">NIM</th>
                                    <th scope="col" className="px-4 py-3">Prodi</th>
                                    <th scope="col" className="px-4 py-3">Tempat PPL</th>
                                    <th scope="col" className="px-4 py-3 text-center">Nilai Pamong</th>
                                    <th scope="col" className="px-4 py-3 text-center">Nilai Supervisor</th>
                                    <th scope="col" className="px-4 py-3">Status</th>
                                    <th scope="col" className="px-4 py-3 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dataMahasiswa?.map((item, index) => (
                                    <tr key={index} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{item.number}</td>
                                        <td className="px-4 py-3">{item?.nama_mahasiswa}</td>
                                        <td className="px-4 py-3">{item?.nim}</td>
                                        <td className="px-4 py-3">{item?.nama_prodi}</td>
                                        <td className="px-4 py-3">{item?.nama_sekolah}</td>
                                        <td className="px-4 py-3 text-center">{item?.nilai_pamong || "-"}</td>
                                        <td className="px-4 py-3 text-center">{item?.nilai_supervisor_ppl || "-"}</td>
                                        <td className="px-4 py-3">
                                            <Chip 
                                                label={item?.status} 
                                                color={item?.status === "Sudah Dinilai" ? "success" : "error"} 
                                                size="small"
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <button
                                                className="inline-flex items-center bg-blue-500 p-2 text-white hover:bg-blue-600 rounded-lg transition-colors"
                                                onClick={() => router.visit(`/supervisor-ppl/classroom/mahasiswa/${data?.id_sekolah}/${item?.nim}`)}
                                                title="Lihat Detail"
                                            >
                                                <MdOpenInNew size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </SupervisorPPLLayout>
    );
};

const ListMahasiswa = (props) => {
    return (
        <SekolahProvider data={props.data}>
            <ListMahasiswaContent {...props} />
        </SekolahProvider>
    );
};

export default ListMahasiswa;
