import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
    Alert,
    Snackbar,
    Box,
    ThemeProvider,
    createTheme,
    LinearProgress,
    Button,
    Tooltip,
} from "@mui/material";
import { MapPin, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { Head } from "@inertiajs/react";
import axios from "axios";
import Header from "@/Components/frontpage/Header";
import { kabupaten, kecamatan, desa } from "daftar-wilayah-indonesia";
import LowonganList from "@/Components/Mahasiswa/LowonganKPM/LowonganList";
import PaginationControls from "@/Components/Mahasiswa/LowonganKPM/PaginationControlls";
import FilterWilayah from "@/Components/Mahasiswa/LowonganKPM/FilterWilayah";
import ButtomFooter from "@/Components/frontpage/ButtomFooter";
import Navigation from "@/Components/Mahasiswa/Navigation";

import SetLocationModal from "@/Components/Mahasiswa/SetLocationModal";

const theme = createTheme({
    palette: {
        primary: {
            main: "#008a01",
            light: "#66b967",
            dark: "#006e01",
            contrastText: "#fff",
        },
    },
});

export default function KPM({ flash }) {
    const [notify, setNotify] = useState(!!flash.message);
    const [notifyStatus, setNotifyStatus] = useState("default");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [dataLowongan, setDataLowongan] = useState([]);
    const [rawData, setRawData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(null);
    const [filters, setFilters] = useState({
        regency: "",
        sub_district: "",
        village: "",
    });
    const [maxRadius, setMaxRadius] = useState(10);
    const [hasLocation, setHasLocation] = useState(false);
    const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

    const [regency, setRegency] = useState(null);
    const [subDistrict, setSubDistrict] = useState(null);
    const [village, setVillage] = useState(null);
    const listOfRegencies = useMemo(() => kabupaten("11"), []);
    const [listOfSubdistricts, setListOfSubdistricts] = useState([]);
    const [listOfVillages, setListOfVillages] = useState([]);

    useEffect(() => {
        if (flash.message) {
            setNotifyStatus(flash.message.success ? "success" : "error");
            setNotify(true);
        }
    }, [flash.message]);

    const fetchData = async (filterParams = filters, page = currentPage) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get("/api/lowongankpm", {
                params: { page, ...filterParams },
            });
            const { data } = response;
            setDataLowongan(data.data);
            setRawData(data);
            setTotalPages(data?.last_page ?? 0);
            setMaxRadius(data?.max_radius ?? 10);
            setHasLocation(data?.has_location ?? false);
            
            // Auto open modal if location not set
            if (!data?.has_location && page === 1 && !filterParams.regency) {
                setIsLocationModalOpen(true);
            }
        } catch (err) {
            setError(err.response?.data?.message || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currentPage]);

    const handleFilter = () => {
        const newFilters = {
            regency: regency?.kode,
            sub_district: subDistrict?.kode,
            village: village?.kode,
        };
        console.log(newFilters);
        setFilters(newFilters);
        setCurrentPage(1);
        fetchData(newFilters, 1);
    };

    const getLocationDetails = useCallback((kpm) => {
        const kab = kabupaten("11").find((i) => i.kode === kpm.regency)?.nama;
        const kec = kecamatan(kpm.regency).find((i) => i.kode === kpm.sub_district)?.nama;
        const des = desa(kpm.sub_district).find((i) => i.kode === kpm.village)?.nama;
        return `${kab}, ${kec}, ${des}`;
    }, []);


    return (
        <ThemeProvider theme={theme}>
            <Head title="Lowongan KPM" />
            <Header />
            
            <SetLocationModal 
                open={isLocationModalOpen} 
                onClose={() => setIsLocationModalOpen(false)} 
                onSuccess={() => {
                    setNotifyStatus("success");
                    setNotify(true);
                    fetchData();
                }}
            />

            <main className="flex flex-col items-center w-full px-6 lg:px-10 z-[0]">
                <section className="bg-white w-full shadow-xl ring-gray-200 rounded-xl px-4 pt-3 max-w-5xl mt-4">
                    <div className="py-5 flex flex-col gap-y-4">
                        <h2 className="text-neutral-600 font-medium text-lg">
                            Pilihan Tempat KPM
                        </h2>

                        <FilterWilayah
                            regency={regency}
                            subDistrict={subDistrict}
                            village={village}
                            listOfRegencies={listOfRegencies}
                            listOfSubdistricts={listOfSubdistricts}
                            listOfVillages={listOfVillages}
                            onRegencyChange={(val) => {
                                setRegency(val);
                                setSubDistrict(null);
                                setVillage(null);
                                setListOfSubdistricts(kecamatan(val.kode));
                                setListOfVillages([]);
                            }}
                            onSubDistrictChange={(val) => {
                                setSubDistrict(val);
                                setVillage(null);
                                setListOfVillages(desa(val.kode));
                            }}
                            onVillageChange={setVillage}
                            onFilterClick={handleFilter}
                            extraActions={
                                !loading && (
                                    <Tooltip title={hasLocation ? "Ubah lokasi tempat tinggal Anda" : "Set lokasi untuk mendapatkan rekomendasi"}>
                                        <Button
                                            onClick={() => setIsLocationModalOpen(true)}
                                            variant="outlined"
                                            color={hasLocation ? "primary" : "warning"}
                                            startIcon={hasLocation ? <MapPin size={18} /> : <AlertTriangle size={18} />}
                                            sx={{ 
                                                borderRadius: "10px", 
                                                py: 1, 
                                                px: 2, 
                                                textTransform: "none", 
                                                fontWeight: 600,
                                                borderColor: hasLocation ? "rgba(0, 138, 1, 0.5)" : "warning.main",
                                                '&:hover': {
                                                    borderColor: hasLocation ? "primary.main" : "warning.dark",
                                                    bgcolor: hasLocation ? "rgba(0, 138, 1, 0.04)" : "rgba(237, 108, 2, 0.04)"
                                                }
                                            }}
                                        >
                                            {hasLocation ? "Ubah Lokasi" : "Set Lokasi"}
                                        </Button>
                                    </Tooltip>
                                )
                            }
                        />

                        <hr className="border-gray-200" />
                        
                        <h1 className="text-neutral-600 font-medium text-lg">Rekomendasi Berdasarkan lokasi terdekat</h1>
                    
                        {!loading && (
                            <div className="mt-2 mb-4">
                                {hasLocation ? (
                                    dataLowongan.some(item => (item.distance ?? 999) <= maxRadius) ? (
                                        <p className="text-[11px] text-green-700 font-bold flex items-center gap-1.5 px-3 py-2 bg-green-50 border border-green-100 rounded-lg w-fit">
                                            <CheckCircle size={14} className="text-green-500" />
                                            Ditemukan {dataLowongan.filter(item => (item.distance ?? 999) <= maxRadius).length} lokasi KPM yang sangat dekat dengan tempat tinggal Anda!
                                        </p>
                                    ) : (
                                        <p className="text-[11px] text-gray-500 italic flex items-center gap-1.5 px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg w-fit">
                                            <Info size={14} className="text-gray-400" />
                                            Tidak ada lokasi KPM dalam radius {maxRadius} KM. Menampilkan semua lokasi berdasarkan jarak terdekat.
                                        </p>
                                    )
                                ) : (
                                    <p className="text-[11px] text-amber-700 italic flex items-center gap-1.5 px-3 py-2 bg-amber-50 border border-amber-100 rounded-lg w-fit">
                                        <AlertTriangle size={14} className="text-amber-500" />
                                        Lokasi Anda belum diatur. Set lokasi untuk mendapatkan rekomendasi jarak yang akurat.
                                    </p>
                                )}
                            </div>
                        )}
                        
                        <LowonganList
                            data={dataLowongan}
                            loading={loading}
                            maxRadius={maxRadius}
                        />

                        <PaginationControls
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onChange={setCurrentPage}
                        />
                    </div>
                </section>
            </main>
            <ButtomFooter />
            {/* <Footer currentTab={0} /> */}
            <Navigation />
        </ThemeProvider>
    );
}
