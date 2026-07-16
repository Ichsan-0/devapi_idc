import React, { useState, useEffect } from "react";
import MUIDataTable from "mui-datatables";
import { Head, Link, router } from "@inertiajs/react";
import { Alert, Button, Snackbar } from "@mui/material";
import { MdDelete, MdOpenInNew } from "react-icons/md";
import { GrFormView } from "react-icons/gr";
import { TiEdit } from "react-icons/ti";
import Modal from "@/Components/Modal";

import AdminLayout from "@/Layouts/Admin/AdminLayout";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import Card from "@/Components/Card";

const ListProdi = ({ daftarprodi, flash }) => {
    const [openDialog, setOpenDialog] = useState(false);
    const [idObjToDelete, setIdObjToDelete] = useState(null);
    const [notify, setNotify] = useState(flash.message !== null ? true : false);
    const [notifyStatus, setNotifyStatus] = useState("default");

    const columns = [
        {
            name: "No",
            label: "No",
            options: {
                filter: false,
                sort: false,
                customBodyRender: (value, tableMeta) => {
                    return tableMeta.rowIndex + 1; // Adjust index to be 1-based
                },
            },
        },
        { name: "name", label: "Nama Prodi" },
        { name: "kode", label: "Kode" },
        {
            name: "id",
            label: "Action",
            options: {
                customBodyRender: (value) => (
                    <div className="flex flex-row justify-center items-center gap-x-2">
                        <ul className="flex flex-row justify-center items-center text-lg">
                            <li
                                className="p-1 bg-yellow-500 text-white rounded-l-md cursor-pointer hover:scale-[1.1]"
                                onClick={(e) => handleOnEditClick(e, value)}
                            >
                                <TiEdit />
                            </li>
                            <li
                                className="text-white bg-red-500 p-1  rounded-r-md cursor-pointer hover:scale-[1.1] "
                                onClick={(e) => handleOnDeleteClick(e, value)}
                            >
                                <MdDelete />
                            </li>
                        </ul>
                    </div>
                ),
                filter: false,
                sort: false,
                setCellHeaderProps: () => ({
                    style: { textAlign: "center" },
                }),
            },
        },
    ];

    const options = {
        filterType: "multiselect",
        selectableRows: false,
    };

    const onDialogClose = () => {
        setOpenDialog(false);
        setIdObjToDelete(null);
    };


    const handleOnEditClick = (e, id) => {
        e.preventDefault();
        router.visit(`/admin/prodi/edit/${id}`);
    };

    const handleOnDeleteClick = (e, id) => {
        setOpenDialog(true);
        setIdObjToDelete(id);
    };

    const handleConfirmClick = () => {
        router.post(
            `/admin/prodi/${idObjToDelete}`,
            { _method: "delete" },
            { preserveScroll: true }
        );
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
        <AdminLayout>
            <Head title="Prodi" />
            <div className="flex flex-col">
                <PageBreadcrumb pageTitle="Daftar Program Studi" />

                <Modal
                    show={openDialog}
                    closeable={true}
                    onClose={onDialogClose}
                >
                    <div className="p-6">
                        <h2 className="text-lg font-medium text-gray-900">
                            Konfirmasi Hapus Program Studi
                        </h2>
                        <p className="mt-3 text-sm text-gray-600">
                            Apakah Anda yakin ingin menghapus Program Studi ini? Data yang telah dihapus tidak dapat dikembalikan.
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                            <Button 
                                variant="outlined" 
                                color="inherit" 
                                onClick={onDialogClose}
                                sx={{ textTransform: 'none', fontWeight: 600 }}
                            >
                                Batal
                            </Button>
                            <Button 
                                variant="contained" 
                                color="error" 
                                onClick={handleConfirmClick}
                                disableElevation
                                sx={{ textTransform: 'none', fontWeight: 600 }}
                            >
                                Ya, Hapus Data
                            </Button>
                        </div>
                    </div>
                </Modal>
                
                <Card title="Daftar Program Studi">
                    <div className="flex w-full justify-end gap-x-3 py-2">
                        <Button
                            variant="outlined"
                            onClick={(e) => {
                                e.preventDefault();
                                router.visit("/admin/prodi/import");
                            }}
                        >
                            Import
                        </Button>
                        <Button
                            variant="contained"
                            onClick={(e) => {
                                e.preventDefault();
                                router.visit("/admin/prodi/add");
                            }}
                        >
                            Tambah
                        </Button>
                    </div>
                    <MUIDataTable
                        title={""}
                        data={daftarprodi}
                        columns={columns}
                        options={options}
                    />
                </Card>
            </div>
            <Snackbar
                open={notify}
                anchorOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
                autoHideDuration={2000}
                onClose={handleCloseNotify}
            >
                <Alert
                    onClose={handleCloseNotify}
                    severity={notifyStatus}
                    variant="filled"
                    sx={{ width: "100%" }}
                >
                    {flash.message && flash.message[notifyStatus]}
                </Alert>
            </Snackbar>
        </AdminLayout>
    );
};

export default ListProdi;
