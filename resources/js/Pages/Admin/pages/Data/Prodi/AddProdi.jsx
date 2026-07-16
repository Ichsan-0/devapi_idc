import React, { useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import {
    Breadcrumbs,
    Button,
    TextField,
} from "@mui/material";
import { NavigateNext } from "@mui/icons-material";
import InputError from "@/Components/InputError";

import AdminLayout from "@/Layouts/Admin/AdminLayout";
import Card from "@/Components/Card";

export const AddProdi = () => {
    const { data, setData, post, processing, errors } = useForm({
        name: null,
        kode: null,
    });
    const [name, setName] = useState(null);
    const [code, setCode] = useState(null);

    const handleNameChange = (e) => {
        setName(e.target.value);
        setData("name", e.target.value);
    };
    const handleCodeChange = (e) => {
        setCode(e.target.value);
        setData("kode", e.target.value);
    };

    const onSubmit = (e) => {
        e.preventDefault();
        post("/admin/prodi/save", {
            _method: "post",
        });
    };

    return (
        <AdminLayout>
            <Head title="Add Prodi" />
            <div className="flex flex-col w-full gap-y-4">
                <div className="mb-2">
                    <Breadcrumbs separator={<NavigateNext fontSize="small" />}>
                        <Link href="/admin/daftarprodi" className="text-blue-600 hover:underline">Prodi</Link>
                        <span className="text-gray-500">Tambah</span>
                    </Breadcrumbs>
                </div>
                
                <Card title="Tambah Program Studi">
                    <div className="flex flex-col w-full gap-y-4 py-2">
                        <div className="grid grid-cols-1 md:grid-cols-2 w-full gap-4 ">
                            <div className="flex flex-col w-full">
                                <TextField
                                    id="nama"
                                    label="Nama Prodi"
                                    value={name}
                                    onChange={(e) => handleNameChange(e)}
                                    placeholder="Nama Prodi"
                                    fullWidth
                                />
                                {errors.name && (
                                    <InputError message={errors.name} />
                                )}
                            </div>
                            <div className="flex flex-col w-full">
                                <TextField
                                    id="kode_prodi"
                                    value={code}
                                    onChange={(e) => handleCodeChange(e)}
                                    label="Kode Prodi"
                                    placeholder="Kode Prodi"
                                    fullWidth
                                />
                                {errors.kode && (
                                    <InputError message={errors.kode} />
                                )}
                            </div>
                        </div>
                        <div className="mt-2">
                            <Button
                                variant="contained"
                                onClick={(e) => onSubmit(e)}
                                disabled={processing}
                                disableElevation
                                sx={{ py: 1.5, px: 4, textTransform: 'none', fontWeight: 600 }}
                            >
                                Simpan Prodi Baru
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>
        </AdminLayout>
    );
};
export default AddProdi;
