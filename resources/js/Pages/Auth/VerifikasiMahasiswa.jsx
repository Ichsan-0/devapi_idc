import { useEffect, useState } from "react";
import { Head, useForm, usePage } from "@inertiajs/react";
import { Alert, CircularProgress, Snackbar, TextField } from "@mui/material";
import gambar from "../../../../public/assets/landmark-uinar-scaled.jpg";
import InputError from "@/Components/InputError";

export default function VerifikasiMahasiswa() {
    const { flash } = usePage().props;

    const { data, setData, post, processing, errors } = useForm({
        nim: "",
        tanggal_lahir: "",
    });

    const [notif, setNotif] = useState(false);

    useEffect(() => {
        if (errors.nim || errors.tanggal_lahir) {
            setNotif(false);
        }
    }, [errors]);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("verifikasi.mahasiswa.check"), { preserveScroll: true });
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 items-center w-full min-h-screen bg-white">
            <Head title="Verifikasi Mahasiswa" />

            {/* Panel Kiri : Form */}
            <div className="flex w-full min-h-screen justify-center items-start md:items-center flex-col bg-white px-6 py-10">
                <div className="flex w-full max-w-[500px] mb-5 items-start">
                    <img
                        className="w-20"
                        src="https://upload.wikimedia.org/wikipedia/commons/a/af/Lambang_UIN_Ar-Raniry.png"
                        alt="Logo UIN Ar-Raniry"
                    />
                </div>

                {/* Card Form */}
                <div className="w-full max-w-[500px] bg-white shadow-lg rounded-2xl p-8 border border-gray-100">
                    <h1 className="text-2xl font-bold mb-1 text-gray-800">
                        Verifikasi Mahasiswa
                    </h1>
                    <p className="text-sm text-gray-400 mb-7">
                        Masukkan NIM dan tanggal lahir untuk memverifikasi data Anda sebelum melakukan pendaftaran.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* NIM */}
                        <div>
                            <TextField
                                id="nim"
                                label="NIM"
                                type="text"
                                fullWidth
                                value={data.nim}
                                onChange={(e) => setData("nim", e.target.value)}
                                placeholder="Contoh: 210101234"
                                disabled={processing}
                            />
                            <InputError message={errors.nim} className="mt-1" />
                        </div>

                        {/* Tanggal Lahir */}
                        <div>
                            <TextField
                                id="tanggal_lahir"
                                label="Tanggal Lahir"
                                type="date"
                                fullWidth
                                value={data.tanggal_lahir}
                                onChange={(e) => setData("tanggal_lahir", e.target.value)}
                                InputLabelProps={{ shrink: true }}
                                disabled={processing}
                            />
                            <InputError message={errors.tanggal_lahir} className="mt-1" />
                        </div>

                        {/* Tombol */}
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 rounded-xl transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {processing ? (
                                <>
                                    <CircularProgress size={18} sx={{ color: "white" }} />
                                    <span>Memeriksa...</span>
                                </>
                            ) : "Verifikasi"}
                        </button>
                    </form>
                </div>
            </div>

            {/* Panel Kanan : Gambar */}
            <img
                src={gambar}
                className="hidden md:block h-full w-full object-cover fixed right-0 top-0 bottom-0"
                style={{ width: "50%", height: "100vh" }}
                alt="UIN Ar-Raniry"
            />
        </div>
    );
}
