import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Autocomplete,
    CircularProgress,
    Box,
    Typography,
    IconButton,
    Tooltip,
    Alert,
    Fade
} from "@mui/material";
import { MapPin, X, Info, CheckCircle, Search, Navigation, Compass } from "lucide-react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";

// Fix Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

function MapClickHandler({ setPosition }) {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
        },
    });
    return null;
}

function RecenterMap({ position }) {
    const map = useMap();
    useEffect(() => {
        if (position) {
            map.setView(position, map.getZoom());
        }
    }, [position, map]);
    return null;
}

export default function SetLocationModal({ open, onClose, onSuccess }) {
    const [coords, setCoords] = useState({ lat: 5.5483, lng: 95.3238 });
    const [address, setAddress] = useState("");
    const [searchSuggestions, setSearchSuggestions] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleLocationSearch = async (query) => {
        if (!query) return;

        // Magic Link & Coords Detection
        const gmapsRegex = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
        const gmapsMatch = query.match(gmapsRegex);
        const coordsRegex = /^(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)$/;
        const coordsMatch = query.match(coordsRegex);
        const isShortUrl = query.includes("maps.app.goo.gl") || query.includes("goo.gl/maps");

        if (gmapsMatch || coordsMatch || isShortUrl) {
            if (isShortUrl) {
                setIsSearching(true);
                try {
                    const response = await axios.post("/mahasiswa/unshorten-maps", { url: query });
                    if (response.data.status === "success") {
                        const { lat, lon } = response.data;
                        const newCoords = { lat: parseFloat(lat), lng: parseFloat(lon) };
                        setCoords(newCoords);
                        fetchAddress(lat, lon);
                    }
                } catch (error) {
                    setError("Gagal memproses link Google Maps tersebut.");
                } finally {
                    setIsSearching(false);
                }
                return;
            }

            const lat = parseFloat(gmapsMatch ? gmapsMatch[1] : coordsMatch[1]);
            const lon = parseFloat(gmapsMatch ? gmapsMatch[2] : coordsMatch[2]);
            setCoords({ lat, lng: lon });
            fetchAddress(lat, lon);
            return;
        }

        if (query.length < 3) return;
        setIsSearching(true);
        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=5&countrycodes=id`);
            setSearchSuggestions(response.data || []);
        } catch (error) {
            console.error("Search error:", error);
        } finally {
            setIsSearching(false);
        }
    };

    const fetchAddress = async (lat, lon) => {
        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
            if (response.data && response.data.display_name) {
                setAddress(response.data.display_name);
            }
        } catch (error) {
            console.error("Reverse geocoding error:", error);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError(null);
        try {
            await axios.post("/mahasiswa/set-coordinate", {
                latitude: coords.lat,
                longitude: coords.lng,
            });
            onSuccess();
            onClose();
        } catch (error) {
            setError(error.response?.data?.message || "Terjadi kesalahan saat menyimpan lokasi.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog 
            open={open} 
            onClose={onClose} 
            maxWidth="sm" 
            fullWidth
            TransitionComponent={Fade}
            TransitionProps={{ timeout: 500 }}
            PaperProps={{
                sx: { 
                    borderRadius: '28px', 
                    overflow: 'hidden',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px)',
                }
            }}
        >
            <DialogTitle sx={{ p: 4, pb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box>
                        <Typography variant="h6" fontWeight="800" sx={{ color: '#1a1a1a', lineHeight: 1.2 }}>Set Lokasi Presisi</Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight="500">Bantu sistem menghitung jarak KPM</Typography>
                    </Box>
                </Box>
                <IconButton 
                    onClick={onClose} 
                    sx={{ 
                        bgcolor: 'rgba(0,0,0,0.05)',
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.1)' }
                    }}
                >
                    <X size={20} />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 4, pt: 2 }}>
                {error && (
                    <Alert severity="error" sx={{ mb: 3, borderRadius: '14px' }} onClose={() => setError(null)}>
                        {error}
                    </Alert>
                )}

                <Box sx={{ mb: 4 }}>
                    <Autocomplete
                        freeSolo
                        options={searchSuggestions}
                        getOptionLabel={(option) => typeof option === "string" ? option : option.display_name}
                        loading={isSearching}
                        onChange={(e, newValue) => {
                            if (newValue && typeof newValue !== "string") {
                                const lat = parseFloat(newValue.lat);
                                const lon = parseFloat(newValue.lon);
                                setCoords({ lat, lng: lon });
                                setAddress(newValue.display_name);
                            }
                        }}
                        onInputChange={(e, val) => handleLocationSearch(val)}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Cari alamat atau paste link Google Maps..."
                                fullWidth
                                variant="outlined"
                                InputProps={{
                                    ...params.InputProps,
                                    sx: { 
                                        borderRadius: '4px',
                                        bgcolor: 'rgba(0,0,0,0.02)',
                                        '& fieldset': { borderColor: 'rgba(0,0,0,0.1)' },
                                        '&:hover fieldset': { borderColor: 'primary.main' },
                                    },
                                    endAdornment: (
                                        <>
                                            {isSearching ? <CircularProgress color="inherit" size={20} /> : <Search size={20} className="text-gray-400 ml-2" />}
                                            {params.InputProps.endAdornment}
                                        </>
                                    )
                                }}
                            />
                        )}
                    />
                    <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1, px: 1 }}>
                        <Compass size={14} className="text-blue-500" />
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                            <span className="text-blue-600 font-bold mb-2">Pro Tip:</span> Paste link Google Maps atau koordinat (lat, lon) untuk deteksi instan.
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ 
                    height: '320px', 
                    borderRadius: '24px', 
                    overflow: 'hidden', 
                    border: '1px solid rgba(0,0,0,0.1)',
                    position: 'relative',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                }}>
                    <MapContainer 
                        center={[coords.lat, coords.lng]} 
                        zoom={14} 
                        style={{ height: "100%", width: "100%" }}
                    >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[coords.lat, coords.lng]} />
                        <MapClickHandler setPosition={(pos) => {
                            setCoords({ lat: pos.lat, lng: pos.lng });
                            fetchAddress(pos.lat, pos.lng);
                        }} />
                        <RecenterMap position={[coords.lat, coords.lng]} />
                    </MapContainer>
                    
                    <Box sx={{ 
                        position: 'absolute', 
                        bottom: 20, 
                        left: 20, 
                        right: 20, 
                        zIndex: 1000,
                        pointerEvents: 'none'
                    }}>
                        <Box sx={{ 
                            bgcolor: 'rgba(255,255,255,0.9)', 
                            backdropFilter: 'blur(12px)',
                            p: 2,
                            borderRadius: '18px',
                            border: '1px solid rgba(255,255,255,0.3)',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                            display: 'flex',
                            gap: 2,
                            alignItems: 'center'
                        }}>
                            <Box sx={{ 
                                p: 1, 
                                borderRadius: '10px', 
                                bgcolor: 'blue', 
                                color: 'white',
                                flexShrink: 0
                            }}>
                                <MapPin size={16} />
                            </Box>
                            <Box>
                                <Typography variant="caption" fontWeight="800" sx={{ display: 'block', mb: 0.2, letterSpacing: 1 }}>
                                    LOKASI TERPILIH
                                </Typography>
                                <Typography variant="caption" color="text.primary" sx={{ 
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                    lineHeight: 1.3,
                                    fontWeight: 600
                                }}>
                                    {address || "Klik pada peta untuk menyesuaikan titik"}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions sx={{ p: 4, pt: 0, gap: 2 }}>
                <Button 
                    onClick={onClose} 
                    sx={{ 
                        borderRadius: '16px', 
                        textTransform: 'none', 
                        px: 3,
                        fontWeight: 600,
                        color: 'text.secondary'
                    }}
                >
                    Nanti Saja
                </Button>
                <Button 
                    onClick={handleSubmit} 
                    variant="contained" 
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <CheckCircle size={18} />}
                    sx={{ 
                        borderRadius: '4px', 
                        textTransform: 'none', 
                        px: 4,
                        py: 1.2,
                        fontWeight: 700,
                        background: 'blue',
                    }}
                >
                    Konfirmasi Lokasi
                </Button>
            </DialogActions>
        </Dialog>
    );
}
