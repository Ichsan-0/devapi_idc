import DynamicModal from "@/Components/DynamicModal";
import PageBreadcrumb from "@/Components/PageBreadcrumb";
import { useModal } from "@/Hooks/useModal";
import AdminLayout from "@/Layouts/Admin/AdminLayout";
import { Autocomplete, TextField, Button as MuiButton, CircularProgress } from "@mui/material";
import { useState } from "react";
import Button from "@/Components/Button";
import { Search } from "@mui/icons-material";
import MasterSekolahViewSkeleton from "@/Components/AdminNew/MasterSekolahViewSkeleton";
import axios from "axios";
import { config } from "@/config/config";
import { useEffect } from "react";
import { desa, kabupaten, kecamatan } from "daftar-wilayah-indonesia";
import LoaderOnButton from "@/Components/LoaderOnButtn";
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle map clicks and update position
function MapClickHandler({ setPosition }) {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
        },
    });
    return null;
}

// Component to recenter map when coordinates change
function RecenterMap({ position }) {
    const map = useMap();
    useEffect(() => {
        if (position) {
            map.setView(position, map.getZoom());
        }
    }, [position, map]);
    return null;
}

export default function ViewDesa({ id, max_radius }) {
    const [formData, setFormData] = useState({
        name: "",
        regency: "",
        sub_district: "",
        village: "",
        description: "",
        latitude: null,
        longitude: null
    });
    const [maxRadius, setMaxRadius] = useState(max_radius || 10);
    const [geocodingStatus, setGeocodingStatus] = useState("idle");
    const [detectedAddress, setDetectedAddress] = useState("");
    const [searchSuggestions, setSearchSuggestions] = useState([]);
    const [isSearchingLocation, setIsSearchingLocation] = useState(false);

    const [dataKabupaten, setDataKabupaten] = useState(kabupaten('11'))
    const [dataKecamatan, setDataKecamatan] = useState([]);
    const [dataDesa, setDataDesa] = useState([]);
    const [loading, setLoading] = useState(false);
    const [validationError, setValidationError] = useState({});

    const [regency, setRegency] = useState(null);
    const [subDistrict, setSubDistrict] = useState(null);
    const [village, setVillage] = useState(null);
    const { openModal, closeModal, isOpen } = useModal();

    const getData = async ()=>{
        try{
            setLoading(true)
            const response = await axios.get(`${config.base_url}/api/admin/data/master-desa/${id}`);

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

    // Helper to get address from coordinates (Reverse Geocoding)
    const fetchAddressFromCoords = async (lat, lon) => {
        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`);
            if (response.data && response.data.display_name) {
                setDetectedAddress(response.data.display_name);
            }
        } catch (error) {
            console.error("Reverse geocoding error:", error);
        }
    };

    // Helper for location search autocomplete + Magic Link/Coords Detection
    const handleLocationSearch = async (query) => {
        if (!query) return;

        // Poin: Magic Link Detection (Google Maps URL)
        // Format: https://www.google.com/maps/@lat,lon,zoomz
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
                    const response = await axios.post(`${config.base_url}/admin/data/master-desa/unshorten-maps`, { url: query });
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
            return; // Stop searching if it's a magic input
        }

        if (query.length < 3) return;
        setIsSearchingLocation(true);
        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=5&addressdetails=1&countrycodes=id`);
            setSearchSuggestions(response.data || []);
        } catch (error) {
            console.error("Search error:", error);
        } finally {
            setIsSearchingLocation(false);
        }
    };

    const handleAutoGeocode = async () => {
        const villageName = getDesa(formData.village, formData.sub_district)?.nama;
        const subDistrictName = getKecamatan(formData.sub_district, formData.regency)?.nama;
        const regencyName = getKabupaten(formData.regency)?.nama;

        if (!villageName || !subDistrictName || !regencyName) {
            alert("Lengkapi data wilayah terlebih dahulu.");
            return;
        }

        setGeocodingStatus("loading");
        // Construct a more precise query: Desa + Kecamatan + Kabupaten + Provinsi + Country
        const addressStr = `${villageName}, Kecamatan ${subDistrictName}, ${regencyName}, Aceh, Indonesia`.replace(/\s+/g, ' ');

        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addressStr)}&limit=1`);
            if (response.data && response.data.length > 0) {
                const { lat, lon } = response.data[0];
                const newLat = parseFloat(lat);
                const newLon = parseFloat(lon);
                setFormData(prev => ({
                    ...prev,
                    latitude: newLat,
                    longitude: newLon
                }));
                setGeocodingStatus("success");
                fetchAddressFromCoords(newLat, newLon);
            } else {
                setGeocodingStatus("error");
                alert("Lokasi desa spesifik tidak ditemukan. Peta diarahkan ke pusat kecamatan, silakan geser/klik peta untuk titik presisi.");
                
                // Fallback to Sub-district
                const fallbackQuery = `Kecamatan ${subDistrictName}, ${regencyName}, Aceh, Indonesia`;
                const fallbackRes = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fallbackQuery)}&limit=1`);
                if (fallbackRes.data && fallbackRes.data.length > 0) {
                    const { lat, lon } = fallbackRes.data[0];
                    setFormData(prev => ({
                        ...prev,
                        latitude: parseFloat(lat),
                        longitude: parseFloat(lon)
                    }));
                }
            }
        } catch (error) {
            console.error("Geocoding error:", error);
            setGeocodingStatus("error");
            alert("Terjadi kesalahan saat mencari lokasi. Silakan coba lagi.");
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
            payload.append("description", formData.description);
            if (formData.latitude !== null && formData.latitude !== undefined && formData.latitude !== "") {
                payload.append("latitude", formData.latitude);
            }
            if (formData.longitude !== null && formData.longitude !== undefined && formData.longitude !== "") {
                payload.append("longitude", formData.longitude);
            }


            await axios.post(
                `${config.base_url}/api/admin/data/master-desa/${id}?_method=PATCH`,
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
                <PageBreadcrumb pageTitle="Master Desa" />
                <div className="p-5 border border-gray-200 bg-white rounded-2xl dark:border-gray-800 lg:p-6">
                    {loading ? (
                        <MasterSekolahViewSkeleton />
                    ) : (
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                            <div>
                                <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
                                    Informasi Desa
                                </h4>

                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
                                    <div>
                                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                                            Nama Desa
                                        </p>
                                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                                            {formData?.name}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                                            Deskripsi
                                        </p>
                                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                                            {formData?.description}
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

                                {/* Map View Section */}
                                <div className="mt-8">
                                    <p className="mb-4 text-xs leading-normal text-gray-500 dark:text-gray-400">
                                        Lokasi Desa di Peta
                                    </p>
                                        <div className="h-[300px] w-full rounded-2xl overflow-hidden border border-gray-200 z-0">
                                            <MapContainer 
                                                center={formData.latitude && formData.longitude ? [formData.latitude, formData.longitude] : [5.5483, 95.3238]} 
                                                zoom={15} 
                                                style={{ height: '100%', width: '100%' }}
                                            >
                                            <TileLayer
                                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            />
                                            {formData.latitude && formData.longitude && (
                                                <>
                                                    <Marker position={[formData.latitude, formData.longitude]} />
                                                    <Circle
                                                        key={`outer-radius-${maxRadius}-${formData.latitude}-${formData.longitude}`}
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
                                    Edit Desa
                                </h4>
                            </div>
                            <form
                                className="flex flex-col"
                                onSubmit={handleSave}
                            >
                                <div className="custom-scrollbar h-[450px] overflow-y-auto px-2 pb-3">
                                    <div className="mt-7">
                                        <h5 className="mb-5 text-lg font-medium text-gray-800 dark:text-white/90 lg:mb-6">
                                            Informasi Desa
                                        </h5>

                                        <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
                                            <div className="flex flex-col w-full">
                                                <TextField
                                                    id="nama"
                                                    name="name"
                                                    value={formData.name}
                                                    label="Nama Desa"
                                                    placeholder="Nama Desa"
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
                                                <TextField
                                                    id="description"
                                                    name="description"
                                                    value={formData.description}
                                                    label="Deskripsi"
                                                    placeholder="Deskripsi"
                                                    onChange={(e) => {
                                                        setFormData({
                                                            ...formData,
                                                            description: e.target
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

                                            {/* Map Picker in Modal */}
                                            <div className="col-span-full mt-4">
                                                <div className="flex flex-col gap-3 mb-4">
                                                    <div className="flex items-center justify-between">
                                                        <h6 className="text-sm font-semibold text-gray-800 dark:text-white/90">Atur Lokasi Spesifik</h6>
                                                        <MuiButton
                                                            variant="contained"
                                                            size="small"
                                                            startIcon={geocodingStatus === 'loading' ? <CircularProgress size={16} color="inherit" /> : <Search />}
                                                            onClick={handleAutoGeocode}
                                                            disabled={geocodingStatus === 'loading'}
                                                            sx={{
                                                                borderRadius: '80px',
                                                                textTransform: 'none',
                                                                fontSize: '0.75rem',
                                                                bgcolor: '#3b82f6',
                                                                '&:hover': { bgcolor: '#2563eb' }
                                                            }}
                                                        >
                                                            {geocodingStatus === 'loading' ? 'Mencari...' : 'Cari Otomatis'}
                                                        </MuiButton>
                                                    </div>
                                                    
                                                    {/* Poin 4: Search Autocomplete */}
                                                    <Autocomplete
                                                        freeSolo
                                                        id="location-search"
                                                        disableClearable
                                                        options={searchSuggestions}
                                                        getOptionLabel={(option) => typeof option === 'string' ? option : option.display_name}
                                                        loading={isSearchingLocation}
                                                        onChange={(event, newValue) => {
                                                            if (newValue && typeof newValue !== 'string') {
                                                                const newLat = parseFloat(newValue.lat);
                                                                const newLon = parseFloat(newValue.lon);
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    latitude: newLat,
                                                                    longitude: newLon
                                                                }));
                                                                setDetectedAddress(newValue.display_name);
                                                            }
                                                        }}
                                                        onInputChange={(event, newInputValue) => {
                                                            handleLocationSearch(newInputValue);
                                                        }}
                                                        renderInput={(params) => (
                                                            <>
                                                                <TextField
                                                                    {...params}
                                                                    label="Cari nama jalan atau tempat spesifik..."
                                                                    size="small"
                                                                    InputProps={{
                                                                        ...params.InputProps,
                                                                        type: 'search',
                                                                        endAdornment: (
                                                                            <>
                                                                                {isSearchingLocation ? <CircularProgress color="inherit" size={20} /> : null}
                                                                                {params.InputProps.endAdornment}
                                                                            </>
                                                                        ),
                                                                    }}
                                                                />
                                                                {/* Poin: UI Instructions for Magic Link */}
                                                                <div className="mt-1 flex items-center gap-1.5 px-1">
                                                                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
                                                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-blue-600 dark:text-blue-400">
                                                                            <circle cx="12" cy="12" r="10"></circle>
                                                                            <line x1="12" y1="16" x2="12" y2="12"></line>
                                                                            <line x1="12" y1="8" x2="12.01" y2="8"></line>
                                                                        </svg>
                                                                    </div>
                                                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 italic">
                                                                        <span className="font-semibold text-blue-600">Tips:</span> Paste link Google Maps atau koordinat (lat, lon) untuk deteksi otomatis.
                                                                    </p>
                                                                </div>
                                                            </>
                                                        )}
                                                    />
                                                    
                                                    {/* Magic Link Help Guide */}
                                                    <div className="bg-gray-50 dark:bg-white/[0.03] rounded-xl p-3 border border-dashed border-gray-200 dark:border-gray-700">
                                                        <p className="text-[10px] font-bold text-gray-700 dark:text-gray-200 mb-2 uppercase tracking-widest">Cara Cepat Ambil Lokasi dari Google Maps:</p>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            <div className="flex gap-2 items-start">
                                                                <div className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 px-2 py-0.5 rounded text-[10px] font-bold text-blue-600">1</div>
                                                                <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-relaxed">
                                                                    <span className="font-semibold text-gray-800 dark:text-white">Via Link:</span> Buka lokasi di Google Maps, salin <b>URL di browser</b>, lalu paste ke kotak di atas.
                                                                </p>
                                                            </div>
                                                            <div className="flex gap-2 items-start">
                                                                <div className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 px-2 py-0.5 rounded text-[10px] font-bold text-blue-600">2</div>
                                                                <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-relaxed">
                                                                    <span className="font-semibold text-gray-800 dark:text-white">Via Klik Kanan:</span> Klik kanan pada titik di Google Maps, klik pada <b>angka koordinat</b> untuk menyalin, lalu paste.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="relative group">
                                                    <div className="h-[300px] w-full rounded-2xl overflow-hidden border border-gray-200 z-0 shadow-inner">
                                                        <MapContainer 
                                                            center={formData.latitude && formData.longitude ? [formData.latitude, formData.longitude] : [5.5483, 95.3238]} 
                                                            zoom={15} 
                                                            style={{ height: '100%', width: '100%' }}
                                                        >
                                                            <TileLayer
                                                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                                            />
                                                            {/* Poin 2: Re-enable click to adjust */}
                                                            <MapClickHandler setPosition={(pos) => {
                                                                setFormData(prev => ({...prev, latitude: pos.lat, longitude: pos.lng}));
                                                                fetchAddressFromCoords(pos.lat, pos.lng);
                                                            }} />
                                                            
                                                            {formData.latitude && formData.longitude && (
                                                                <>
                                                                    <Marker position={[formData.latitude, formData.longitude]} />
                                                                    <Circle
                                                                        key={`modal-radius-sekolah-${maxRadius}-${formData.latitude}-${formData.longitude}`}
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
                                                    <div className="absolute top-2 right-2 z-[1000] bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-[10px] text-gray-500 border border-gray-200 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                                        Klik peta untuk menyesuaikan titik
                                                    </div>
                                                </div>

                                                {/* Poin 5: Reverse Geocoding Confirmation Label */}
                                                {detectedAddress && (
                                                    <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-xl">
                                                        <p className="text-[10px] uppercase tracking-wider font-bold text-blue-600 mb-1">Lokasi Terdeteksi</p>
                                                        <p className="text-xs text-blue-800 leading-relaxed italic">
                                                            "{detectedAddress}"
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="flex gap-4 mt-4">
                                                    <TextField
                                                        label="Latitude"
                                                        value={formData.latitude || ""}
                                                        disabled
                                                        fullWidth
                                                        size="small"
                                                        sx={{ bgcolor: 'gray.50' }}
                                                    />
                                                    <TextField
                                                        label="Longitude"
                                                        value={formData.longitude || ""}
                                                        disabled
                                                        fullWidth
                                                        size="small"
                                                        sx={{ bgcolor: 'gray.50' }}
                                                    />
                                                </div>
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
