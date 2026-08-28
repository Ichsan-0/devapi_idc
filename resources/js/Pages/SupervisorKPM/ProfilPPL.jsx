import React from "react";
import SupervisorPPLLayout from "@/Layouts/SupervisorKPM/ClassroomPPL/SupervisorPPLLayout";
import { Head, useForm } from "@inertiajs/react";
import { TextField } from "@mui/material";
import Button from "@/Components/Button";
import LoaderOnButton from "@/Components/LoaderOnButtn";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import { IoArrowBack } from "react-icons/io5";
import SekolahProvider from "@/Context/SekolahContext";

const ProfilPPL = ({ supervisor, user }) => {
    const { data, setData, post, processing, errors } = useForm({
        name: supervisor?.name || user?.name || "",
        no_hp_wa: supervisor?.no_hp_wa || "",
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('supervisor-kpm.profile.save'));
    };

    return (
        <SekolahProvider data={null}>
            <SupervisorPPLLayout>
                <Head title="Profil" />
                <div className="flex flex-col w-full">

                    <button
                        onClick={() => window.history.back()}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-4 w-fit group"
                    >
                        <IoArrowBack className="group-hover:-translate-x-1 transition-transform" size={20} />
                        <span className="font-medium">Kembali</span>
                    </button>

                    <div className="p-5 border border-gray-200 bg-white rounded-2xl dark:border-gray-800 lg:p-6">
                        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                            <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                                Informasi Personal
                            </h4>

                            <div className="grid grid-cols-1 gap-6">
                                <div className="flex flex-col w-full">
                                    <TextField
                                        label="Username / NIP"
                                        value={user?.username || ""}
                                        disabled
                                        variant="outlined"
                                        fullWidth
                                        sx={{
                                            "& .MuiInputBase-input.Mui-disabled": {
                                                WebkitTextFillColor: "rgba(0, 0, 0, 0.6)",
                                            },
                                        }}
                                    />
                                    <p className="mt-1 text-xs text-gray-500">Username tidak dapat diubah.</p>
                                </div>

                                <div className="flex flex-col w-full">
                                    <TextField
                                        label="Nama Lengkap"
                                        value={data.name}
                                        onChange={(e) => setData("name", e.target.value)}
                                        error={!!errors.name}
                                        helperText={errors.name}
                                        variant="outlined"
                                        fullWidth
                                        required
                                    />
                                </div>

                                <div className="flex flex-col w-full">
                                    <TextField
                                        label="No HP / WhatsApp"
                                        value={data.no_hp_wa}
                                        onChange={(e) => setData("no_hp_wa", e.target.value)}
                                        error={!!errors.no_hp_wa}
                                        helperText={errors.no_hp_wa || "Contoh: 081234567890"}
                                        variant="outlined"
                                        fullWidth
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end mt-4">
                                <Button
                                    disabled={processing}
                                    type="submit"
                                    className="w-full lg:w-auto"
                                >
                                    {processing ? <LoaderOnButton /> : "Simpan Perubahan"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </SupervisorPPLLayout>
        </SekolahProvider>
    );
};

export default ProfilPPL;
