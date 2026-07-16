import React, { useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import { Breadcrumbs, Button, TextField } from "@mui/material";
import { NavigateNext } from "@mui/icons-material";

import AdminLayout from "@/Layouts/Admin/AdminLayout";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import Card from "@/Components/Card";

const EditProdi = ({ prodi }) => {
    const [name, setName] = useState(prodi?.name || null);
    const [code, setCode] = useState(prodi?.kode || null);
    const { data, setData, post, processing, errors } = useForm({
        name: name,
        kode: code,
    });
    function submit(e) {
        e.preventDefault();
        router.post(`/admin/prodi/${prodi.id}`, {
            _method: "patch",
            ...data,
        });
    }
    const handleNamaChange = (e) => {
        setName(e.target.value);
        setData("name", e.target.value);
    };

    const handleCodeChange = (e) => {
        setCode(e.target.value);
        setData("kode", e.target.value);
    };
    return (
        <AdminLayout>
            <Head title="Edit Prodi" />
            <div className="flex flex-col">
                <div className="mb-4">
                    <Breadcrumbs separator={<NavigateNext fontSize="small" />}>
                        <Link href="/admin/daftarprodi" className="text-blue-600 hover:underline">Prodi</Link>
                        <span className="text-gray-500">Edit</span>
                    </Breadcrumbs>
                </div>
                
                <Card title="Edit Program Studi">
                    <div className="flex w-full py-2">
                        <form
                            className="flex flex-col gap-y-4 w-full"
                            onSubmit={submit}
                        >
                            <div className="flex w-full">
                                <TextField
                                    fullWidth
                                    label="Nama Prodi"
                                    placeholder="Nama Prodi"
                                    value={name}
                                    onChange={(e) => handleNamaChange(e)}
                                />
                            </div>
                            <div className="flex w-full">
                                <TextField
                                    fullWidth
                                    label="Kode Prodi"
                                    placeholder="Kode Prodi"
                                    value={code}
                                    onChange={(e) => handleCodeChange(e)}
                                />
                            </div>
                            <div className="mt-2">
                                <Button variant="contained" type="submit" disabled={processing} disableElevation sx={{ py: 1.5, px: 4, textTransform: 'none', fontWeight: 600 }}>
                                    Simpan Perubahan
                                </Button>
                            </div>
                        </form>
                    </div>
                </Card>
            </div>
        </AdminLayout>
    );
};

export default EditProdi;
