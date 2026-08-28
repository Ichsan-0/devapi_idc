import React, { useState, useEffect } from "react";
import { Head, router } from "@inertiajs/react";
import axios from "axios";
import AdminLayout from "@/Layouts/Admin/AdminLayout";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import MasterSekolahViewSkeleton from "@/Components/AdminNew/MasterSekolahViewSkeleton";
import { Alert, Snackbar } from "@mui/material";

export default function Edit({ data, base_url }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        username: "",
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const id = data?.id_supervisor;

    const fetchData = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(
                `${base_url}/api/admin/users/supervisor-kpm/${id}`
            );
            const resData = response.data?.data;
            setFormData({
                name: resData?.name || "",
                email: resData?.email || "",
                username: resData?.username || "",
            });
        } catch (err) {
            setError(err.response?.data?.message || "Gagal memuat data.");
            console.error("Error fetching detail:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchData();
        }
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            // Using FormData because the original implementation used it, 
            // but usually axios handles objects fine for JSON. 
            // Original used FormData and POST to /update/{id}
            const response = await axios.post(
                `${base_url}/api/admin/users/supervisor-kpm/update/${id}`,
                formData
            );

            if (response.data?.success) {
                setSuccess(response.data?.message || "Data berhasil diperbarui");
                // Optional: redirect back after success
                setTimeout(() => {
                    router.visit("/admin/users/supervisor-kpm");
                }, 1500);
            } else {
                setError(response.data?.message || "Gagal memperbarui data.");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Gagal memperbarui data.");
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <AdminLayout>
            <Head title="Edit Supervisor KPM" />
            <div className="flex flex-col gap-3">
                <PageBreadcrumb
                    home={"/admin/users/supervisor-kpm"}
                    pageTitle="Edit Supervisor KPM"
                />

                {error && (
                    <Alert severity="error" className="mx-3">
                        {error}
                    </Alert>
                )}

                <div className="p-5 border border-gray-200 bg-white rounded-2xl dark:border-gray-800 lg:p-6">
                    {loading ? (
                        <MasterSekolahViewSkeleton />
                    ) : (
                        <div className="flex flex-col gap-6">
                            {/* Header */}
                            <div className="flex items-center gap-4">
                                <div>
                                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                                        {formData.name || "-"}
                                    </h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Supervisor KPM
                                    </p>
                                </div>
                            </div>

                            <hr className="border-gray-200 dark:border-gray-700" />

                            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                                <h5 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                    Informasi Akun
                                </h5>

                                <div className="grid grid-cols-1 gap-6">
                                    {/* Name Field */}
                                    <div className="relative">
                                        <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-medium text-blue-600 dark:bg-gray-800">
                                            Nama Supervisor
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                            placeholder="Masukkan Nama Supervisor"
                                        />
                                    </div>

                                    {/* Email Field */}
                                    <div className="relative">
                                        <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-medium text-blue-600 dark:bg-gray-800">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                            placeholder="Masukkan Email"
                                        />
                                    </div>

                                    {/* Username Field */}
                                    <div className="relative">
                                        <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-medium text-blue-600 dark:bg-gray-800">
                                            Username
                                        </label>
                                        <input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                            placeholder="Masukkan Username"
                                        />
                                    </div>
                                </div>

                                <div className="mt-2">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none disabled:bg-blue-400"
                                    >
                                        {saving ? "Menyimpan..." : "Submit"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>

            <Snackbar
                open={!!success}
                autoHideDuration={4000}
                onClose={() => setSuccess(null)}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert severity="success" variant="filled">
                    {success}
                </Alert>
            </Snackbar>
        </AdminLayout>
    );
}
