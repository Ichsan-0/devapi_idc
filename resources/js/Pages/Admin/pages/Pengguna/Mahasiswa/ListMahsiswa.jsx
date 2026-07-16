import React, { useState, useEffect } from "react";
import { Head, router } from "@inertiajs/react";
import MUIDataTable from "mui-datatables";
import { Alert, Button, Chip, Snackbar } from "@mui/material";
import { MdDelete, MdOpenInNew } from "react-icons/md";
import { TiEdit } from "react-icons/ti";

import AdminLayout from "@/Layouts/Admin/AdminLayout";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import Modal from "@/Components/Modal";

const ListMahsiswa = ({ daftarmahasiswa, flash }) => {
    const [openDialog, setOpenDialog] = useState(false);
    const [idObjToDelete, setIdObjToDelete] = useState(null);
    const [notify, setNotify] = useState(flash.message !== null);
    const [notifyStatus, setNotifyStatus] = useState("default");

    const getStatus = (value) => {
        if (value === "submitted") return "warning";
        if (value === "rejected") return "error";
        if (value === "accepted") return "success";
        return "default";
    };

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
        { name: "name", label: "Nama Mahasiswa" },
        { name: "nim", label: "NIM" },
        { name: "nama_prodi", label: "Prodi" },
        { name: "no_hp_wa", label: "No HP/WA" },
        {
            name: "status",
            label: "Status",
            options: {
                customBodyRender: (value) => (
                    <Chip color={getStatus(value)} label={value} size="small" variant="outlined" />
                ),
                filter: true,
                sort: true,
            },
        },
        {
            name: "nim",
            label: "Aksi",
            options: {
                filter: false,
                sort: false,
                customBodyRender: (value) => (
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => router.get(`/admin/mahasiswa/detail/${value}`)}
                            className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all"
                            title="Detail"
                        >
                            <MdOpenInNew size={18} />
                        </button>
                        <button
                            onClick={() => router.get(`/admin/mahasiswa/detail/${value}`)}
                            className="p-1.5 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-600 hover:text-white transition-all"
                            title="Edit"
                        >
                            <TiEdit size={18} />
                        </button>
                        <button
                            onClick={() => handleOnDeleteClick(value)}
                            className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all"
                            title="Hapus"
                        >
                            <MdDelete size={18} />
                        </button>
                    </div>
                ),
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

    const handleOnDeleteClick = (id) => {
        setOpenDialog(true);
        setIdObjToDelete(id);
    };

    const handleConfirmClick = (e) => {
        e.preventDefault();
        // router.post(`/admin/mahasiswa/${idObjToDelete}`, { _method: "delete" });
        onDialogClose();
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
            <Head title="Daftar Mahasiswa" />
            <div className="flex flex-col gap-5">
                <PageBreadcrumb
                    home="/admin/dashboard"
                    pageTitle="Daftar Mahasiswa"
                />

                <div className="p-4 border border-gray-200 bg-white rounded-2xl dark:border-gray-800 dark:bg-gray-900 lg:p-6 shadow-sm">
                    <MUIDataTable
                        title={"Daftar Mahasiswa"}
                        data={daftarmahasiswa}
                        columns={columns}
                        options={options}
                    />
                </div>
            </div>

            <Modal show={openDialog} closeable={true} onClose={onDialogClose}>
                <div className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                        Konfirmasi Hapus
                    </h2>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.
                    </p>
                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600"
                            onClick={onDialogClose}
                        >
                            Batal
                        </button>
                        <button
                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
                            onClick={handleConfirmClick}
                        >
                            Hapus Data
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

export default ListMahsiswa;
