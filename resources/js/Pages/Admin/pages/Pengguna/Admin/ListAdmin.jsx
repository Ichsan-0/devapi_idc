import React, { useState, useEffect, useRef } from "react";
import { Head, router } from "@inertiajs/react";
import MUIDataTable from "mui-datatables";
import { Alert, Button, Snackbar } from "@mui/material";
import { MdDelete, MdEdit } from "react-icons/md";

import AdminLayout from "@/Layouts/Admin/AdminLayout";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import Modal from "@/Components/Modal";

const ListAdmin = ({ daftaradmin, flash, base_url }) => {
    const [openDialog, setOpenDialog] = useState(false);
    const [idObjToDelete, setIdObjToDelete] = useState(null);
    const [notify, setNotify] = useState(flash.message !== null);
    const [notifyStatus, setNotifyStatus] = useState("default");
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const dropdownRef = useRef(null);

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

    const columns = [
        {
            name: "No",
            label: "No",
            options: {
                filter: false,
                sort: false,
                customBodyRender: (value, tableMeta) => tableMeta.rowIndex + 1,
            },
        },
        {
            name: "name",
            label: "Nama Admin",
            options: {
                customBodyRender: (value) => (
                    <span className="font-semibold text-gray-900 dark:text-white">{value}</span>
                )
            }
        },
        { name: "email", label: "Email" },
        { name: "username", label: "Username" },
        {
            name: "id",
            label: "Aksi",
            options: {
                filter: false,
                sort: false,
                customBodyRender: (value, tableMeta) => {
                    const rowData = daftaradmin[tableMeta.rowIndex];
                    return (
                        <div className="relative flex justify-end">
                            <button
                                onClick={() => toggleDropdown(tableMeta.rowIndex)}
                                className="p-1 hover:bg-gray-100 rounded-full transition-colors dark:hover:bg-gray-700"
                            >
                                <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                </svg>
                            </button>
                            {dropdownOpen === tableMeta.rowIndex && (
                                <div
                                    ref={dropdownRef}
                                    className="absolute right-0 mt-2 w-36 z-50 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 overflow-hidden"
                                >
                                    <button
                                        onClick={() => router.get(`/admin/edit-admin/${rowData.id}`)}
                                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2 text-gray-700 dark:text-gray-300"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleOnDeleteClick(rowData.email)}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        Hapus
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                },
            },
        },
    ];

    const options = {
        filterType: "multiselect",
        selectableRows: "none",
        elevation: 0,
        responsive: "standard",
        textLabels: {
            body: {
                noMatch: "Maaf, data tidak ditemukan",
            },
        },
    };

    const onDialogClose = () => {
        setOpenDialog(false);
        setIdObjToDelete(null);
    };

    const handleOnDeleteClick = (email) => {
        setOpenDialog(true);
        setIdObjToDelete(email);
    };

    const handleConfirmClick = (e) => {
        e.preventDefault();
        router.post(
            `/admin/delete/${idObjToDelete}`,
            { _method: "delete" },
            { 
                preserveScroll: true,
                onSuccess: () => onDialogClose()
            }
        );
    };

    useEffect(() => {
        if (flash.message) {
            setNotifyStatus(flash.message.success ? "success" : "error");
            setNotify(true);
        }
    }, [flash.message]);

    const handleCloseNotify = (event, reason) => {
        if (reason === "clickaway") return;
        setNotify(false);
    };

    return (
        <AdminLayout>
            <Head title="Daftar Administrator" />
            <div className="flex flex-col gap-5">
                <PageBreadcrumb
                    home="/admin/dashboard"
                    pageTitle="Daftar Administrator"
                />

                <div className="p-4 border border-gray-200 bg-white rounded-2xl dark:border-gray-800 dark:bg-gray-900 lg:p-6 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Daftar Admin</h3>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={() => router.get("/admin/add")}
                            sx={{ textTransform: "none", borderRadius: '10px', px: 3, py: 1 }}
                        >
                            + Tambah Admin
                        </Button>
                    </div>

                    <MUIDataTable
                        data={daftaradmin}
                        columns={columns}
                        options={options}
                    />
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

export default ListAdmin;
