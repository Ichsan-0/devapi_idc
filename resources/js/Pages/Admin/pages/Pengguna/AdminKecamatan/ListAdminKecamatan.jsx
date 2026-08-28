import React, { useState, useEffect, useRef } from "react";
import { Head, router } from "@inertiajs/react";
import axios from "axios";
import { Alert, Button, Snackbar } from "@mui/material";
import { ThreeDot } from "react-loading-indicators";
import { kecamatan } from "daftar-wilayah-indonesia";

import AdminLayout from "@/Layouts/Admin/AdminLayout";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import Modal from "@/Components/Modal";

const ListAdminKecamatan = ({ daftarmahasiswa, message, base_url, flash }) => {
    const [openDialog, setOpenDialog] = useState(false);
    const [idObjToDelete, setIdObjToDelete] = useState(null);
    const [notify, setNotify] = useState(flash.message !== null);
    const [notifyStatus, setNotifyStatus] = useState("default");
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const dropdownRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [dataRuang, setDataRuang] = useState([]);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [searchKey, setSearchKey] = useState("");
    const [visiblePages, setVisiblePages] = useState([]);
    const [prevPage, setPrevPage] = useState(null);

    const getVisiblePages = (page, data) => {
        let totalPages = data.last_page;
        const vvisiblePages = [];
        if (totalPages <= 5) {
            for (let i = 1; i <= totalPages; i++) vvisiblePages.push(i);
        } else {
            vvisiblePages.push(1);
            if (page > 4) vvisiblePages.push("...");
            for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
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
                `${base_url}/api/admin/data/admin-kecamatan/query?page=${currentPage}&search_key=${searchKey}`
            );
            setDataRuang(response.data);
            setCurrentPage(response.data.current_page);
            setLastPage(response.data.last_page);
            getVisiblePages(response.data.current_page, response.data);
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const deleteRecords = async (id) => {
        setLoading(true);
        setError(null);
        try {
            await axios.post(`${base_url}/api/admin/oprator-kecamatan/delete/${id}`);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const bulkDelete = async () => {
        setLoading(true);
        setError(null);
        try {
            await axios.post(`${base_url}/api/admin/oprator-kecamatan/bulk-delete`);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    const exportExcel = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post(
                `${base_url}/api/admin/oprator-kecamatan/export`,
                {},
                { responseType: "blob" }
            );
            const blob = new Blob([response.data], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });
            const downloadUrl = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = downloadUrl;
            a.download = "data_kredential_admin_kecamatan.xlsx";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(downloadUrl);
        } catch (err) {
            setError("Gagal mengekspor data.");
        } finally {
            setLoading(false);
        }
    };

    const generate = async () => {
        setLoading(true);
        setError(null);
        try {
            const kecKabAcehBesar = kecamatan("1108");
            const kecKabBandaAceh = kecamatan("1171");
            const data_desa = [
                ...Object.values(kecKabAcehBesar),
                ...Object.values(kecKabBandaAceh),
            ];
            await axios.post(`${base_url}/api/admin/admin-kecamatan/generate`, { data_desa });
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (currentPage !== prevPage) {
            fetchData();
            setPrevPage(currentPage);
        }
    }, [currentPage, prevPage]);

    useEffect(() => {
        if (flash.message) {
            setNotifyStatus(flash.message.success ? "success" : "error");
            setNotify(true);
        }
    }, [flash.message]);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= lastPage) setCurrentPage(page);
    };

    const toggleDropdown = (id) => {
        setDropdownOpen((prevOpen) => (prevOpen === id ? null : id));
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const onDialogClose = () => {
        setOpenDialog(false);
        setIdObjToDelete(null);
    };

    const handleOnDeleteClick = (id) => {
        setOpenDialog(true);
        setIdObjToDelete(id);
    };

    const handleConfirmClick = (e) => {
        e.preventDefault();
        deleteRecords(idObjToDelete);
        onDialogClose();
    };

    const handleCloseNotify = (event, reason) => {
        if (reason === "clickaway") return;
        setNotify(false);
    };

    return (
        <AdminLayout>
            <Head title="Daftar Admin Kecamatan" />
            <div className="flex flex-col gap-5">
                <PageBreadcrumb
                    home="/admin/dashboard"
                    pageTitle="Daftar Admin Kecamatan"
                />

                <div className="p-4 border border-gray-200 bg-white rounded-2xl dark:border-gray-800 dark:bg-gray-900 lg:p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant="contained"
                                color="warning"
                                disabled={loading}
                                size="small"
                                sx={{ textTransform: "none", borderRadius: '8px' }}
                                onClick={generate}
                            >
                                Generate
                            </Button>
                            <Button
                                variant="contained"
                                color="error"
                                disabled={loading}
                                size="small"
                                sx={{ textTransform: "none", borderRadius: '8px' }}
                                onClick={bulkDelete}
                            >
                                Bulk Delete
                            </Button>
                            <Button
                                variant="contained"
                                color="primary"
                                disabled={loading}
                                size="small"
                                sx={{ textTransform: "none", borderRadius: '8px' }}
                                onClick={exportExcel}
                            >
                                Export
                            </Button>
                        </div>

                        <div className="relative w-full md:w-64">
                            <input
                                type="text"
                                value={searchKey}
                                onChange={(e) => setSearchKey(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && fetchData()}
                                placeholder="Cari Operator..."
                                className="w-full rounded-lg border border-gray-300 py-2 pl-3 pr-10 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                            <button
                                onClick={fetchData}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {error && (
                        <Alert severity="error" className="mb-4">
                            {error}
                        </Alert>
                    )}

                    <div className="relative overflow-x-auto">
                        {loading && (
                            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 dark:bg-gray-900/50">
                                <ThreeDot color="#4F61E3" size="medium" />
                            </div>
                        )}

                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800 dark:text-gray-400">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">No</th>
                                    <th className="px-4 py-3 font-semibold">Nama Operator</th>
                                    <th className="px-4 py-3 font-semibold">Email</th>
                                    <th className="px-4 py-3 font-semibold">Username</th>
                                    <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {dataRuang?.data?.length > 0 ? (
                                    dataRuang.data.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <td className="px-4 py-4 text-gray-900 dark:text-gray-300">{item.row_index}</td>
                                            <td className="px-4 py-4 font-medium text-gray-900 dark:text-white">{item?.nama_opt}</td>
                                            <td className="px-4 py-4">{item?.email}</td>
                                            <td className="px-4 py-4">{item?.username}</td>
                                            <td className="px-4 py-4 text-right relative">
                                                <button
                                                    onClick={() => toggleDropdown(index)}
                                                    className="p-1 hover:bg-gray-100 rounded-full transition-colors dark:hover:bg-gray-700"
                                                >
                                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                                    </svg>
                                                </button>
                                                {dropdownOpen === index && (
                                                    <div
                                                        ref={dropdownRef}
                                                        className="absolute right-0 mt-2 w-36 z-50 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 overflow-hidden"
                                                    >
                                                        <button
                                                            onClick={() => router.get(`/admin/admin-kecamatan/detail/${item.user_id}`)}
                                                            className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                                            Detail
                                                        </button>
                                                        <button
                                                            onClick={() => handleOnDeleteClick(item.email)}
                                                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                            Hapus
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-8 text-center text-gray-400">Data tidak ditemukan.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-6">
                        <p className="text-sm text-gray-500">
                            Menampilkan {dataRuang.from || 0} sampai {dataRuang.to || 0} dari {dataRuang.total || 0} data
                        </p>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                            </button>
                            {visiblePages.map((p, i) => (
                                <button
                                    key={i}
                                    onClick={() => typeof p === 'number' && handlePageChange(p)}
                                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                                        currentPage === p
                                            ? "bg-blue-600 text-white"
                                            : "hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-400"
                                    }`}
                                >
                                    {p}
                                </button>
                            ))}
                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === lastPage}
                                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <Modal show={openDialog} closeable={true} onClose={onDialogClose}>
                <div className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        Yakin ingin menghapus
                    </h2>
                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                        Data yang sudah dihapus tidak bisa dikembalikan
                    </p>
                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            className="px-6 py-2 text-sm font-medium text-blue-600 bg-white border border-blue-600 rounded-lg hover:bg-blue-50 transition-all"
                            onClick={handleConfirmClick}
                        >
                            yakin
                        </button>
                        <button
                            className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all"
                            onClick={onDialogClose}
                        >
                            tidak
                        </button>
                    </div>
                </div>
            </Modal>

            <Snackbar
                open={notify}
                autoHideDuration={3000}
                onClose={handleCloseNotify}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert severity={notifyStatus} variant="filled" onClose={handleCloseNotify}>
                    {flash.message && flash.message[notifyStatus]}
                </Alert>
            </Snackbar>
        </AdminLayout>
    );
};

export default ListAdminKecamatan;
