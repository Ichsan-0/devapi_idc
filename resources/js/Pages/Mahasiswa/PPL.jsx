import {
    Alert,
    Snackbar,
    Box,
    Button,
    CircularProgress,
    LinearProgress,
    Tooltip,
} from "@mui/material";
import PropTypes from "prop-types";
import { FaBuilding } from "react-icons/fa6";
import { MapPin, AlertTriangle, CheckCircle, Info } from "lucide-react";
import SetLocationModal from "@/Components/Mahasiswa/SetLocationModal";

import { ThemeProvider, createTheme } from "@mui/material/styles";
import React, { useEffect, useState } from "react";
import { Head, router } from "@inertiajs/react";
import Header from "@/Components/frontpage/Header";
import Footer from "@/Components/frontpage/Footer";
import { kabupaten, kecamatan, desa } from "daftar-wilayah-indonesia";
import axios from "axios";
import { useInView } from "react-intersection-observer";
import Navigation from "@/Components/Mahasiswa/Navigation";
import ButtomFooter from "@/Components/frontpage/ButtomFooter";
import LowonganList from "@/Components/Mahasiswa/LowonganPPL/LowonganList";
import Search from "@/Components/Search";
import { SettingsSystemDaydream } from "@mui/icons-material";
import PaginationControls from "@/Components/Mahasiswa/LowonganKPM/PaginationControlls";
function CustomTabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3, bgcolor: "#fcfcfc" }}>{children}</Box>
            )}
        </div>
    );
}

CustomTabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
};

const theme = createTheme({
    palette: {
        primary: {
            main: "#008a01",
            light: "#66b967",
            dark: "#006e01",
            contrastText: "fff",
        },
    },
});

const PPL = ({ flash, tempat_ppl, auth }) => {
    // const { ref, inView, entry } = useInView({});
    const [notify, setNotify] = useState(!!flash.message);
    const [notifyStatus, setNotifyStatus] = useState("default");
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(null);

    const [searchKey, setSearchKey] = useState(null);
    const [searchInput, setSearchInput] = useState(null);

    const [dataLowongan, setDataLowongan] = useState([]);
    const [rawData, setRawData] = useState([]);
    const [filters, setFilters] = useState({
        nim: auth?.user?.username,
        search: "",
    });
    const [maxRadius, setMaxRadius] = useState(10);
    const [hasLocation, setHasLocation] = useState(false);
    const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

    useEffect(() => {
        if (flash.message !== null) {
            console.log("notify=> ", notify);
            if (flash.message.success) {
                setNotifyStatus("success");
            } else {
                setNotifyStatus("error");
            }
        }
        setNotify(true);
    }, [flash.message]);

    const fetchData = async (filters_a = filters) => {
        setLoading(true);
        setError(null);

        axios
            .get(`/api/user/ppl/vacancies`, {
                params: { 
                    page: currentPage, 
                    nim:auth?.user?.username,
                    search : searchKey || ""
                 },
            })
            .then((response) => {
                const { data } = response;
                setDataLowongan(data.data);
                setRawData(data);
                setTotalPages(data?.last_page);
                setMaxRadius(data?.max_radius ?? 10);
                setHasLocation(data?.has_location ?? false);
                
                // Auto open modal if location not set
                if (!data?.has_location && currentPage === 1 && !searchKey) {
                    setIsLocationModalOpen(true);
                }
            })
            .catch((err) => {
                setError(err.response?.data?.message || "An error occurred");
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
    }, [currentPage, searchKey]);

    const handleCloseNotify = (event, reason) => {
        if (reason === "clickaway") {
            return;
        }
        setNotify(false);
    };

    const handleSearchChange = (e) => {
        setSearchInput(e.target.value);
        setTimeout(()=>{
            setSearchKey(e.target.value);
            setCurrentPage(1);

        },2500);
    };

    return (
        <ThemeProvider theme={theme}>
            <Head title="Lowngan PPL" />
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

            {flash.message && (
                <Snackbar
                    open={notify}
                    anchorOrigin={{
                        vertical: "top",
                        horizontal: "right",
                    }}
                    autoHideDuration={3000}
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
            )}
            <main className="flex justify-center flex-col items-center w-full px-6  lg:px-10 z-[0]">
                <div className="flex justify-center items-center w-full mt-4 flex-col">
                    <div className="h-5"></div>

                    <section className="bg-white w-full rounded-xl ring-gray-200 px-4 pt-3 max-w-5xl">
                        <div className="py-5">
                            <p className="text-neutral-600 font-bold text-lg">
                                Pilihan Tempat PPL
                            </p>
                            <div className="flex flex-col w-full gap-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                    <div className="flex-1 w-full">
                                        <Search
                                            value={searchInput}
                                            onChange={handleSearchChange}
                                        />
                                    </div>
                                    {!loading && (
                                        <div className="shrink-0">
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
                                        </div>
                                    )}
                                </div>

                                <hr className="border-gray-200 mt-2 mb-1" />
                        
                                <h1 className="text-neutral-600 font-medium text-lg">Rekomendasi Berdasarkan lokasi terdekat</h1>

                                {/* Banner Informasi Rekomendasi */}
                                {!loading && (
                                    <div className="mt-2 mb-4">
                                        {hasLocation ? (
                                            dataLowongan.some(item => (item.distance ?? 999) <= maxRadius) ? (
                                                <p className="text-[11px] text-green-700 font-bold flex items-center gap-1.5 px-3 py-2 bg-green-50 border border-green-100 rounded-lg w-fit">
                                                    <CheckCircle size={14} className="text-green-500" />
                                                    Ditemukan {dataLowongan.filter(item => (item.distance ?? 999) <= maxRadius).length} lokasi PPL yang sangat dekat dengan tempat tinggal Anda!
                                                </p>
                                            ) : (
                                                <p className="text-[11px] text-gray-500 italic flex items-center gap-1.5 px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg w-fit">
                                                    <Info size={14} className="text-gray-400" />
                                                    Tidak ada lokasi PPL dalam radius {maxRadius} KM. Menampilkan semua lokasi berdasarkan jarak terdekat.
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
                            </div>
                            <PaginationControls currentPage={currentPage} totalPages={totalPages} onChange={setCurrentPage}/>
                        </div>
                    </section>

                </div>
            </main>
            <ButtomFooter />

            <Navigation />
        </ThemeProvider>
    );
};

export default PPL;
