import DynamicModal from "@/Components/DynamicModal";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import { useModal } from "@/Hooks/useModal";
import AdminLayout from "@/Layouts/Admin/AdminLayout";
import { Autocomplete, TextField } from "@mui/material";
import { useState } from "react";
import Button from "@/Components/Button";
import { PlusIcon } from "lucide-react";
import MasterSekolahViewSkeleton from "@/Components/AdminNew/MasterSekolahViewSkeleton";
import axios from "axios";
import { config } from "@/config/config";
import { useEffect } from "react";
import { desa, kabupaten, kecamatan } from "daftar-wilayah-indonesia";
import LoaderOnButton from "@/Components/LoaderOnButtn";
import { MapContainer, TileLayer, Marker, useMap, Circle, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Marker Icon Leaflet
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

export default function ViewSekolah({id, max_radius}) {
    const [formData, setFormData] = useState({
        name: "",
        regency: "",
        sub_district: "",
        village: "",
        latitude: "",
        longitude: "",
    });

    const [dataKabupaten, setDataKabupaten] = useState(kabupaten('11'))
    const [dataKecamatan, setDataKecamatan] = useState([]);
    const [dataDesa, setDataDesa] = useState([]);
    const [loading, setLoading] = useState(false);

    const [regency, setRegency] = useState(null);
    const [subDistrict, setSubDistrict] = useState(null);
    const [village, setVillage] = useState(null);
    const { openModal, closeModal, isOpen } = useModal();
    
    // Poin: Additional States for Smart Locator
    const [isSearchingLocation, setIsSearchingLocation] = useState(false);
    const [maxRadius, setMaxRadius] = useState(max_radius || 10);
    const [addressLabel, setAddressLabel] = useState("");

    const getData = async ()=>{
        try{
            setLoading(true)
            const response = await axios.get(`${config.base_url}/api/admin/data/master-sekolah/${id}`);

            setFormData(response.data.data);
            setRegency(getKabupaten(response.data?.data?.regency));
            setSubDistrict(getKecamatan(response.data?.data?.sub_district, response.data?.data?.regency));
            setVillage(getDesa(response.data?.data?.village, response.data?.data?.sub_district))
            
            // Poin: Sync Max Radius from Settings
            if (response.data.max_radius) {
                setMaxRadius(response.data.max_radius);
            }

            if (response.data.data.latitude && response.data.data.longitude) {
                fetchAddressFromCoords(response.data.data.latitude, response.data.data.longitude);
            }
        }catch(error){
            setLoading(false);
        }finally{
            setLoading(false);
        }
    }

    const fetchAddressFromCoords = async (lat, lon) => {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`);
            const data = await response.json();
            if (data && data.display_name) {
                setAddressLabel(data.display_name);
            }
        } catch (error) {
            console.error("Reverse geocoding error:", error);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const payload = new FormData();
            payload.append("name", formData.name);
            payload.append("regency", formData.regency);
            payload.append("sub_district", formData.sub_district);
            payload.append("village", formData.village);
            payload.append("latitude", formData.latitude || "");
            payload.append("longitude", formData.longitude || "");

            await axios.post(
                `${config.base_url}/api/admin/data/master-sekolah/${id}?_method=PATCH`,
                payload,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            getData();
            closeModal();
        } catch (error) {
            if (error.response?.status === 422) {
                console.log("heello world");
                setValidationError(error.response.data.errors);
            }
            setLoading(false);
            console.error("Failed to save:", error);
        }finally{
            setLoading(false);
        }
    };

    useEffect(()=>{
        getData();

    }, []);

    // Poin: Layered Auto Geocoding
    const handleAutoGeocode = async () => {
        if (!regency?.nama) return;

        setIsSearchingLocation(true);
        try {
            // Priority 1: Full Address (Village, Sub-District, Regency)
            let query = `${regency.nama}, Aceh, Indonesia`;
            if (subDistrict?.nama) query = `${subDistrict.nama}, ${query}`;
            if (village?.nama) query = `${village.nama}, ${query}`;

            let response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
            let results = await response.json();

            // Fallback: If Village level fails, try Sub-District level
            if ((!results || results.length === 0) && subDistrict?.nama) {
                query = `${subDistrict.nama}, ${regency.nama}, Aceh, Indonesia`;
                response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
                results = await response.json();
            }

            if (results && results.length > 0) {
                const newLat = parseFloat(results[0].lat);
                const newLon = parseFloat(results[0].lon);
                setFormData(prev => ({
                    ...prev,
                    latitude: newLat,
                    longitude: newLon
                }));
                fetchAddressFromCoords(newLat, newLon);
            }
        } catch (error) {
            console.error("Auto geocoding error:", error);
        } finally {
            setIsSearchingLocation(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (village || subDistrict || regency) {
                handleAutoGeocode();
            }
        }, 1200);
        return () => clearTimeout(timeoutId);
    }, [village, subDistrict, regency]);

    // Poin: Magic Link & Coords Detection
    const handleLocationSearch = async (query) => {
        if (!query) return;

        // Poin: Google Maps Long URL Detection
        // Format: ...@lat,lon...
        const gmapsRegex = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
        const gmapsMatch = query.match(gmapsRegex);

        // Poin: Raw Coords Detection
        // Format: lat, lon
        const coordsRegex = /^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/;
        const coordsMatch = query.match(coordsRegex);

        // Poin: Short URL Detection (maps.app.goo.gl)
        const isShortUrl = query.includes('maps.app.goo.gl') || query.includes('goo.gl/maps');

        if (gmapsMatch || coordsMatch || isShortUrl) {
            if (isShortUrl) {
                setIsSearchingLocation(true);
                try {
                    const response = await axios.post(`${config.base_url}/api/admin/data/master-sekolah/unshorten-maps`, { url: query });
                    if (response.data.status === 'success') {
                        const { lat, lon } = response.data;
                        const newLat = parseFloat(lat);
                        const newLon = parseFloat(lon);
                        setFormData(prev => ({
                            ...prev,
                            latitude: newLat,
                            longitude: newLon
                        }));
                        fetchAddressFromCoords(newLat, newLon);
                    }
                } catch (error) {
                    console.error("Short URL unshorten error:", error);
                } finally {
                    setIsSearchingLocation(false);
                }
                return;
            }

            const lat = parseFloat(gmapsMatch ? gmapsMatch[1] : coordsMatch[1]);
            const lon = parseFloat(gmapsMatch ? gmapsMatch[2] : coordsMatch[2]);
            
            setFormData(prev => ({
                ...prev,
                latitude: lat,
                longitude: lon
            }));
            fetchAddressFromCoords(lat, lon);
        }
    };

    // Helper Component for Map Events
    function MapEventsHandler({ onLocationChange }) {
        useMapEvents({
            click(e) {
                const { lat, lng } = e.latlng;
                onLocationChange(lat, lng);
            },
        });
        return null;
    }

    // Helper to fly map to new coordinates
    function ChangeView({ center }) {
        const map = useMap();
        useEffect(() => {
            if (center[0] && center[1]) {
                map.flyTo(center, 15);
            }
        }, [center]);
        return null;
    }

    

    // Poin: Helper for Map Recenter in Outer View
    function RecenterMap({ position }) {
        const map = useMap();
        useEffect(() => {
            if (position && position[0] && position[1]) {
                map.setView(position, 15);
            }
        }, [position]);
        return null;
    }

    const getKabupaten = (kode) => {
        return kabupaten('11').find((item)=> item.kode == kode);
    }

    const getKecamatan = (kecamatanKode, kabupatenKode)=>{
        return kecamatan(kabupatenKode).find((item)=> item.kode == kecamatanKode);

    }
    const getDesa = (desaKode, kecamatanKode) => {
        return desa(kecamatanKode)?.find((item)=> item.kode == desaKode);

    }

    return (
        <AdminLayout>
            <div className="flex flex-col">
                <PageBreadcrumb pageTitle="Master Sekolah" />
                <div className="p-5 border border-gray-200 bg-white rounded-2xl dark:border-gray-800 lg:p-6">
                    {loading ? (
                        <MasterSekolahViewSkeleton />
                    ) : (
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex-grow">
                                <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
                                    Informasi Sekolah
                                </h4>

                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
                                    <div>
                                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                                            Nama Sekolah
                                        </p>
                                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                                            {formData?.name}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                                            Kabupaten
                                        </p>
                                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                                            {getKabupaten(formData?.regency)?.nama}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                                            Kecamatan
                                        </p>
                                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                                            {getKecamatan(formData?.sub_district, formData?.regency)?.nama}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                                            Desa
                                        </p>
                                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                                            {getDesa(formData?.village, formData?.sub_district)?.nama}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                                            Koordinat (Latitude, Longitude)
                                        </p>
                                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                                            {formData.latitude && formData.longitude 
                                                ? `${formData.latitude}, ${formData.longitude}` 
                                                : "Belum diset"}
                                        </p>
                                    </div>
                                </div>

                                {/* Map View Section (Outer) */}
                                <div className="mt-8">
                                    <p className="mb-4 text-xs leading-normal text-gray-500 dark:text-gray-400">
                                        Lokasi Sekolah di Peta
                                    </p>
                                    <div className="h-[350px] w-full rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 z-0">
                                        <MapContainer 
                                            center={formData.latitude && formData.longitude ? [formData.latitude, formData.longitude] : [5.5501, 95.3193]} 
                                            zoom={15} 
                                            style={{ height: '100%', width: '100%' }}
                                        >
                                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                            {formData.latitude && formData.longitude && (
                                                <>
                                                    <Marker position={[formData.latitude, formData.longitude]} />
                                                    <Circle
                                                        key={`outer-radius-sekolah-${maxRadius}-${formData.latitude}-${formData.longitude}`}
                                                        center={[formData.latitude, formData.longitude]}
                                                        radius={parseFloat(maxRadius) * 950}
                                                        pathOptions={{
                                                            fillColor: '#3b82f6',
                                                            fillOpacity: 0.1,
                                                            color: '#3b82f6',
                                                            weight: 1,
                                                            dashArray: '5, 5'
                                                        }}
                                                    />
                                                </>
                                            )}
                                            <RecenterMap position={formData.latitude && formData.longitude ? [formData.latitude, formData.longitude] : null} />
                                        </MapContainer>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={openModal}
                                className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200 lg:inline-flex lg:w-auto"
                            >
                                <svg
                                    className="fill-current"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 18 18"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z"
                                        fill=""
                                    />
                                </svg>
                                Edit
                            </button>
                        </div>
                    )}

                    <DynamicModal
                        className="max-w-[700px] m-4"
                        isOpen={isOpen}
                        onClose={closeModal}
                    >
                        <div className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
                            <div className="px-2 pr-14">
                                <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
                                    Edit Sekolah
                                </h4>
                            </div>
                            <form
                                className="flex flex-col"
                                onSubmit={handleSave}
                            >
                                <div className="custom-scrollbar h-[450px] overflow-y-auto px-2 pb-3">
                                    <div className="mt-7">
                                        <h5 className="mb-5 text-lg font-medium text-gray-800 dark:text-white/90 lg:mb-6">
                                            Informasi Sekolah
                                        </h5>

                                        <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
                                            <div className="flex flex-col w-full">
                                                <TextField
                                                    id="nama"
                                                    name="name"
                                                    value={formData.name}
                                                    label="Nama Sekolah"
                                                    placeholder="Nama Sekolah"
                                                    onChange={(e) => {
                                                        setFormData({
                                                            ...formData,
                                                            name: e.target
                                                                .value,
                                                        });
                                                    }}
                                                    multiline
                                                    sx={{
                                                        "& .MuiOutlinedInput-root.Mui-focused":
                                                            {
                                                                outline: "none",
                                                                boxShadow:
                                                                    "none",
                                                            },
                                                        "& .MuiInputBase-input:focus":
                                                            {
                                                                outline: "none",
                                                                boxShadow:
                                                                    "none",
                                                            },
                                                    }}
                                                ></TextField>
                                            </div>
                                            <div className="flex flex-col w-full">
                                                <Autocomplete
                                                    id="kabupaten"
                                                    name="regency"
                                                    sx={{ width: "100%" }}
                                                    value={regency}
                                                    options={dataKabupaten}
                                                    getOptionLabel={(option) =>
                                                        option.nama
                                                    }
                                                    onChange={(e, value) => {
                                                        console.log(value);
                                                        setDataKecamatan(
                                                            kecamatan(
                                                                value.kode
                                                            )
                                                        );
                                                        setRegency(value);
                                                        setSubDistrict(null);
                                                        setVillage(null);

                                                        setFormData({
                                                            ...formData,
                                                            regency: value.kode,
                                                        });
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            label="Kabupaten"
                                                            sx={{
                                                                "& .MuiOutlinedInput-root.Mui-focused":
                                                                    {
                                                                        outline:
                                                                            "none",
                                                                        boxShadow:
                                                                            "none",
                                                                    },
                                                                "& .MuiInputBase-input:focus":
                                                                    {
                                                                        outline:
                                                                            "none",
                                                                        boxShadow:
                                                                            "none",
                                                                    },
                                                            }}
                                                        />
                                                    )}
                                                ></Autocomplete>
                                            </div>
                                            <div className="flex flex-col w-full">
                                                <Autocomplete
                                                    id="kecamatan"
                                                    name="sub_district"
                                                    sx={{ width: "100%" }}
                                                    value={subDistrict}
                                                    options={dataKecamatan}
                                                    getOptionLabel={(option) =>
                                                        option.nama
                                                    }
                                                    onChange={(e, value) => {
                                                        setDataDesa(
                                                            desa(value.kode)
                                                        );

                                                        setSubDistrict(value);
                                                        setVillage(null);

                                                        setFormData({
                                                            ...formData,
                                                            sub_district:
                                                                value.kode,
                                                        });
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            label="Kecamatan"
                                                            sx={{
                                                                "& .MuiOutlinedInput-root.Mui-focused":
                                                                    {
                                                                        outline:
                                                                            "none",
                                                                        boxShadow:
                                                                            "none",
                                                                    },
                                                                "& .MuiInputBase-input:focus":
                                                                    {
                                                                        outline:
                                                                            "none",
                                                                        boxShadow:
                                                                            "none",
                                                                    },
                                                            }}
                                                        />
                                                    )}
                                                ></Autocomplete>
                                            </div>
                                            <div className="flex flex-col w-full">
                                                <Autocomplete
                                                    id="village"
                                                    name="village"
                                                    sx={{ width: "100%" }}
                                                    value={village}
                                                    options={dataDesa}
                                                    getOptionLabel={(option) =>
                                                        option.nama
                                                    }
                                                    onChange={(e, value) => {
                                                        setVillage(value);

                                                        setFormData({
                                                            ...formData,
                                                            village: value.kode,
                                                        });
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            label="Desa"
                                                            sx={{
                                                                "& .MuiOutlinedInput-root.Mui-focused":
                                                                    {
                                                                        outline:
                                                                            "none",
                                                                        boxShadow:
                                                                            "none",
                                                                    },
                                                                "& .MuiInputBase-input:focus":
                                                                    {
                                                                        outline:
                                                                            "none",
                                                                        boxShadow:
                                                                            "none",
                                                                    },
                                                            }}
                                                        />
                                                    )}
                                                ></Autocomplete>
                                            </div>
                                            <div className="flex flex-col w-full lg:col-span-2">
                                                <Autocomplete
                                                    freeSolo
                                                    id="magic-search"
                                                    options={[]}
                                                    onInputChange={(e, value) => handleLocationSearch(value)}
                                                    renderInput={(params) => (
                                                        <>
                                                            <TextField
                                                                {...params}
                                                                label="Cari Tempat / Paste Link Google Maps / Koordinat"
                                                                placeholder="Paste link maps atau ketik nama tempat..."
                                                                helperText={isSearchingLocation ? "Sedang mencari lokasi..." : "Tip: Anda bisa menempelkan URL Google Maps atau koordinat langsung di sini"}
                                                                sx={{
                                                                    "& .MuiOutlinedInput-root.Mui-focused": { outline: "none", boxShadow: "none" },
                                                                }}
                                                            />
                                                            {/* Poin: UI Instructions for Magic Link */}
                                                            <div className="mt-1 flex items-center gap-1.5 px-1">
                                                                <div className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-900/30">
                                                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-blue-600 dark:text-blue-400">
                                                                        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                                                                    </svg>
                                                                </div>
                                                                <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">Smart Village Locator Active</span>
                                                            </div>
                                                        </>
                                                    )}
                                                />
                                            </div>

                                            <div className="flex flex-col w-full lg:col-span-2 mt-2">
                                                <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                                                    <h6 className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5">
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                            <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
                                                        </svg>
                                                        Cara Cepat Ambil Lokasi:
                                                    </h6>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        <div className="flex items-start gap-2">
                                                            <div className="mt-1 flex-shrink-0 w-4 h-4 bg-white dark:bg-gray-800 rounded flex items-center justify-center text-[10px] font-bold border border-gray-200">1</div>
                                                            <p className="text-[11px] text-gray-500 leading-tight">Buka Google Maps di Browser, <b>Salin URL</b> di atas, lalu paste ke kotak pencarian di atas.</p>
                                                        </div>
                                                        <div className="flex items-start gap-2">
                                                            <div className="mt-1 flex-shrink-0 w-4 h-4 bg-white dark:bg-gray-800 rounded flex items-center justify-center text-[10px] font-bold border border-gray-200">2</div>
                                                            <p className="text-[11px] text-gray-500 leading-tight"><b>Klik Kanan</b> pada titik di Google Maps, klik pada <b>Angka Koordinat</b> untuk menyalin, lalu paste di sini.</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col w-full lg:col-span-2">
                                                <div className="h-[250px] w-full rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 relative z-0">
                                                    <MapContainer
                                                        center={[formData.latitude || 5.5501, formData.longitude || 95.3193]}
                                                        zoom={13}
                                                        style={{ height: "100%", width: "100%" }}
                                                    >
                                                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                                        <ChangeView center={[formData.latitude, formData.longitude]} />
                                                        <MapEventsHandler
                                                            onLocationChange={(lat, lng) => {
                                                                setFormData({ ...formData, latitude: lat, longitude: lng });
                                                                fetchAddressFromCoords(lat, lng);
                                                            }}
                                                        />
                                                        {formData.latitude && formData.longitude && (
                                                            <>
                                                                <Marker position={[formData.latitude, formData.longitude]} />
                                                                <Circle
                                                                    key={`modal-radius-sekolah-${maxRadius}-${formData.latitude}-${formData.longitude}`}
                                                                    center={[formData.latitude, formData.longitude]}
                                                                    radius={parseFloat(maxRadius) * 950}
                                                                    pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1 }}
                                                                />
                                                            </>
                                                        )}
                                                    </MapContainer>
                                                </div>
                                                {addressLabel && (
                                                    <div className="mt-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800/30">
                                                        <p className="text-[11px] text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                                                            </svg>
                                                            {addressLabel}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex flex-col w-full">
                                                <TextField
                                                    id="latitude"
                                                    type="text"
                                                    value={formData.latitude || ""}
                                                    label="Latitude"
                                                    placeholder="-5.xxxx"
                                                    sx={{ width: "100%" }}
                                                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                                                ></TextField>
                                            </div>
                                            <div className="flex flex-col w-full">
                                                <TextField
                                                    id="longitude"
                                                    type="text"
                                                    value={formData.longitude || ""}
                                                    label="Longitude"
                                                    placeholder="95.xxxx"
                                                    sx={{ width: "100%" }}
                                                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                                                ></TextField>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        // startIcon={<PlusIcon />}
                                        onClick={closeModal}
                                    >
                                        Close
                                    </Button>
                                    <Button
                                        disabled={loading}
                                        className="relative"
                                        size="sm"
                                        type="submit"
                                    >
                                        {loading ? (
                                            <LoaderOnButton />
                                        ) : (
                                            "Save Changes"
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </DynamicModal>
                </div>
            </div>
        </AdminLayout>
    );
}
