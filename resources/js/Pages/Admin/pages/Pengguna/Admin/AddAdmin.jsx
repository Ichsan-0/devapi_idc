import React, { useState } from "react";
import { Head, router, Link } from "@inertiajs/react";
import AdminLayout from "@/Layouts/Admin/AdminLayout";
import PageBreadcrumb from "@/Components/PageBreadcrumb";

const AddAdmin = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    function submit(e) {
        e.preventDefault();
        setLoading(true);
        router.post("/admin/save", {
            name: name,
            email: email,
            username: username,
            password: password,
        }, {
            onFinish: () => setLoading(false)
        });
    }

    return (
        <AdminLayout>
            <Head title="Tambah Admin" />
            <div className="flex flex-col gap-5">
                <PageBreadcrumb
                    home="/admin/daftaradmin"
                    pageTitle="Tambah Administrator"
                />

                <div className="p-6 border border-gray-200 bg-white rounded-2xl dark:border-gray-800 dark:bg-gray-900 shadow-sm max-w-2xl">
                    <div className="mb-8">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Form Admin Baru</h3>
                        <p className="text-sm text-gray-500">Isi data lengkap di bawah ini untuk menambahkan administrator baru.</p>
                    </div>

                    <form onSubmit={submit} className="flex flex-col gap-6">
                        <div className="relative">
                            <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-semibold text-blue-600 dark:bg-gray-900">
                                Nama Lengkap
                            </label>
                            <input
                                required
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 p-3.5 text-sm transition-all focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                placeholder="Contoh: Budi Santoso"
                            />
                        </div>

                        <div className="relative">
                            <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-semibold text-blue-600 dark:bg-gray-900">
                                Email Address
                            </label>
                            <input
                                required
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 p-3.5 text-sm transition-all focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                placeholder="admin@example.com"
                            />
                        </div>

                        <div className="relative">
                            <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-semibold text-blue-600 dark:bg-gray-900">
                                Username
                            </label>
                            <input
                                required
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 p-3.5 text-sm transition-all focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                placeholder="Contoh: budi_admin"
                            />
                        </div>

                        <div className="relative">
                            <label className="absolute -top-2 left-3 bg-white px-1 text-xs font-semibold text-blue-600 dark:bg-gray-900">
                                Password
                            </label>
                            <input
                                required
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl border border-gray-200 p-3.5 text-sm transition-all focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                placeholder="********"
                            />
                        </div>

                        <div className="flex items-center gap-3 pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="rounded-xl bg-blue-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-blue-700/30 active:scale-95 disabled:bg-blue-400"
                            >
                                {loading ? "Memproses..." : "Simpan Admin"}
                            </button>
                            <Link
                                href="/admin/daftaradmin"
                                className="rounded-xl border border-gray-200 px-8 py-3 text-sm font-bold text-gray-700 transition-all hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                            >
                                Batal
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AddAdmin;
