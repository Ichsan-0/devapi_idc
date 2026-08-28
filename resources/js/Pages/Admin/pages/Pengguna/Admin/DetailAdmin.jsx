import React, { useState, useEffect } from "react";
import { Head, router } from "@inertiajs/react";
import axios from "axios";
import AdminLayout from "@/Layouts/Admin/AdminLayout";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import MasterSekolahViewSkeleton from "@/Components/AdminNew/MasterSekolahViewSkeleton";
import { Alert, Snackbar } from "@mui/material";

export default function DetailAdmin({ id, base_url }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        username: "",
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await axios.get(
                `${base_url}/api/admin/detail-admin?id=${id}`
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
            const response = await axios.post(
                `${base_url}/api/admin/update-admin`,
                {
                    id: id,
                    ...formData,
                }
            );
            setSuccess(response.data?.message || "Data Admin berhasil diperbarui");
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

    // Helper to get initials
    const getInitials = (name) => {
        if (!name) return "AD";
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .substring(0, 2);
    };

    return (
        <AdminLayout>
            <Head title="Detail Admin" />
            <div className="flex flex-col gap-3">
                <PageBreadcrumb
                    home={"/admin/daftaradmin"}
                    pageTitle="Detail Admin"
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
                            {/* Header Profile */}
                            <div className="flex items-center gap-5">
                                <div>
                                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                                        {formData.name || "Administrator"}
                                    </h4>
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Admin Utama
                                    </p>
                                </div>
                            </div>

                            <hr className="border-gray-100 dark:border-gray-800" />

                            <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                                <div className="flex flex-col gap-1">
                                    <h5 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                                        Informasi Akun
                                    </h5>
                                    <p className="text-xs text-gray-500">Kelola informasi dasar akun administrator</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-1 gap-x-8 gap-y-6">
                                    {/* Name Field */}
                                    <div className="relative">
                                        <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-semibold text-blue-600 dark:bg-gray-900 transition-all">
                                            Nama Lengkap
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-gray-200 p-3.5 text-sm font-medium transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                            placeholder="Masukkan Nama Admin"
                                            required
                                        />
                                    </div>

                                    {/* Email Field */}
                                    <div className="relative">
                                        <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-semibold text-blue-600 dark:bg-gray-900 transition-all">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-gray-200 p-3.5 text-sm font-medium transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                            placeholder="Masukkan Email"
                                            required
                                        />
                                    </div>

                                    {/* Username Field */}
                                    <div className="relative">
                                        <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-semibold text-blue-600 dark:bg-gray-900 transition-all">
                                            Username
                                        </label>
                                        <input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-gray-200 p-3.5 text-sm font-medium transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                            placeholder="Masukkan Username"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 pt-2">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="rounded-xl bg-blue-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-blue-700/30 active:scale-95 disabled:bg-blue-400"
                                    >
                                        {saving ? (
                                            <div className="flex items-center gap-2">
                                                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                </svg>
                                                <span>Menyimpan...</span>
                                            </div>
                                        ) : (
                                            "Simpan Perubahan"
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => router.get('/admin/daftaradmin')}
                                        className="rounded-xl border border-gray-200 px-8 py-3 text-sm font-bold text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                                    >
                                        Batal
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
                <Alert severity="success" variant="filled" elevation={6}>
                    {success}
                </Alert>
            </Snackbar>
        </AdminLayout>
    );
}
