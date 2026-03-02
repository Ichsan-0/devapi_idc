import {
    Alert,
    Snackbar,
    Autocomplete,
    Box,
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Chip,
    Modal,
    IconButton,
    Typography,
    Card,
    CardContent,
    Grid,
    Paper,
    Divider,
    Tooltip,
    CircularProgress,
    Tabs,
    Tab,
    InputAdornment,
    OutlinedInput,
} from "@mui/material";
import PropTypes from "prop-types";
import {
    FaWhatsapp,
    FaTimes,
    FaEye,
    FaFilePdf,
    FaDownload,
    FaCheckCircle,
    FaHome,
    FaMapMarkerAlt,
} from "react-icons/fa";
import { styled, ThemeProvider, createTheme } from "@mui/material/styles";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { Head, useForm, Link } from "@inertiajs/react";
import Header from "@/Components/frontpage/Header";
import InputError from "@/Components/InputError";
import { provinsi, kabupaten, kecamatan, desa } from "daftar-wilayah-indonesia";
import {
    CloudUploadOutlined,
    Description,
    Assignment,
    AssignmentInd,
    LocationOn,
    Home,
    Visibility,
    VisibilityOff,
} from "@mui/icons-material";
import ButtomFooter from "@/Components/frontpage/ButtomFooter";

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
            contrastText: "#fff",
        },
        secondary: {
            main: "#1976d2",
            light: "#42a5f5",
            dark: "#1565c0",
        },
        success: {
            main: "#2e7d32",
            light: "#4caf50",
        },
        warning: {
            main: "#ed6c02",
            light: "#ff9800",
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h4: {
            fontWeight: 700,
        },
        h5: {
            fontWeight: 600,
        },
        h6: {
            fontWeight: 600,
        },
    },
    shape: {
        borderRadius: 12,
    },
});

const VisuallyHiddenInput = styled("input")({
    clip: "rect(0,0,0,0)",
    clipPath: "inset(50%)",
    height: 1,
    overflow: "hidden",
    position: "absolute",
    bottom: 0,
    left: 0,
    whiteSpace: "nowrap",
    width: 1,
});

export default function RegistrasiPPKPM({ verifiedData, list_prodi, base_url }) {
    const [notify, setNotify] = useState(false);
    const [notifyStatus, setNotifyStatus] = useState("info");
    const [loadingPreview, setLoadingPreview] = useState(false);
    const [addressTab, setAddressTab] = useState(0);

    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewFile, setPreviewFile] = useState(null);
    const [previewType, setPreviewType] = useState("");
    const [previewTitle, setPreviewTitle] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleAddressTabChange = (event, newValue) => {
        setAddressTab(newValue);
    };

    const listOfProvincies = useMemo(() => provinsi(), []);

    // Form data initialization
    const { data, setData, post, reset, processing, errors } = useForm({
        name: verifiedData.nama || "",
        nim: verifiedData.nim || "",
        email_kampus: verifiedData.email_kampus || "",
        hp: verifiedData.hp || "",
        program_studi: verifiedData.program_studi || "",
        jk: verifiedData.jenis_kelamin || "",
        semester: "",
        ipk: "",
        nilai_micro_teaching: "",
        cluster_kegiatan: "",
        id_prodi: list_prodi.find(p => p.nama === verifiedData.program_studi)?.id || "",
        alamat_asal: verifiedData.alamat || "",

        // Regions Asal
        province_code: "",
        regency_code: "",
        subdistrict_code: "",
        village_code: "",

        // Regions Sekarang
        province_code_now: "",
        regency_code_now: "",
        subdistrict_code_now: "",
        village_code_now: "",

        // Account
        password: "",
        password_confirmation: "",

        // Files
        link_transkrip_nilai: null,
        link_surat_pernyataan: null,
        link_surat_kesiapan: null,
    });

    const [provinceAsal, setProvinceAsal] = useState(null);
    const [regencyAsal, setRegencyAsal] = useState(null);
    const [subDistrictAsal, setSubDistrictAsal] = useState(null);
    const [villageAsal, setVillageAsal] = useState(null);

    const [provinceNow, setProvinceNow] = useState(null);
    const [regencyNow, setRegencyNow] = useState(null);
    const [subDistrictNow, setSubDistrictNow] = useState(null);
    const [villageNow, setVillageNow] = useState(null);

    // Regions logic for Asal
    useEffect(() => {
        setData("province_code", provinceAsal?.kode || "");
        setRegencyAsal(null);
    }, [provinceAsal]);

    useEffect(() => {
        setData("regency_code", regencyAsal?.kode || "");
        setSubDistrictAsal(null);
    }, [regencyAsal]);

    useEffect(() => {
        setData("subdistrict_code", subDistrictAsal?.kode || "");
        setVillageAsal(null);
    }, [subDistrictAsal]);

    useEffect(() => {
        setData("village_code", villageAsal?.kode || "");
    }, [villageAsal]);

    // Regions logic for Sekarang
    useEffect(() => {
        setData("province_code_now", provinceNow?.kode || "");
        setRegencyNow(null);
    }, [provinceNow]);

    useEffect(() => {
        setData("regency_code_now", regencyNow?.kode || "");
        setSubDistrictNow(null);
    }, [regencyNow]);

    useEffect(() => {
        setData("subdistrict_code_now", subDistrictNow?.kode || "");
        setVillageNow(null);
    }, [subDistrictNow]);

    useEffect(() => {
        setData("village_code_now", villageNow?.kode || "");
    }, [villageNow]);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("registrasi.ppkpm.store"));
    };

    const FileUploadSection = ({ file, type, title, description, icon: Icon, error }) => {
        return (
            <Card variant="outlined" sx={{ mb: 2, borderColor: error ? "error.main" : "divider" }}>
                <CardContent>
                    <Box sx={{ display: "flex", alignItems: "flex-start", mb: 2 }}>
                        <Box sx={{ bgcolor: file ? "success.main" : "action.selected", borderRadius: 2, p: 1.5, mr: 2 }}>
                            <Icon sx={{ fontSize: 28, color: file ? "white" : "action.active" }} />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="h6">{title}</Typography>
                            <Typography variant="body2" color="text.secondary">{description}</Typography>
                        </Box>
                    </Box>
                    <Button
                        component="label"
                        variant={file ? "outlined" : "contained"}
                        startIcon={<CloudUploadOutlined />}
                        fullWidth
                    >
                        {file ? "Ganti File" : "Unggah File (PDF)"}
                        <VisuallyHiddenInput type="file" accept="application/pdf" onChange={(e) => setData(type, e.target.files[0])} />
                    </Button>
                    {file && <Typography variant="caption" sx={{ mt: 1, display: "block" }}>Selected: {file.name}</Typography>}
                    {error && <Typography variant="caption" color="error" sx={{ mt: 1, display: "block" }}>{error}</Typography>}
                </CardContent>
            </Card>
        );
    };

    return (
        <ThemeProvider theme={theme}>
            <Head title="Registrasi PPKPM" />
            <Header />

            <main className="flex text-gray-600 justify-center flex-col items-center w-full px-4 md:px-6 lg:px-8 bg-gray-50 min-h-screen pt-20 pb-10">
                <div className="w-full max-w-6xl">
                    <Box sx={{ mb: 4 }}>
                        <Paper elevation={0} sx={{ p: 4, borderRadius: 3, background: "#ffffff", border: "1px solid #e5e7eb" }}>
                            <Typography variant="h4" gutterBottom>Registrasi Mahasiswa PPKPM</Typography>
                            <Typography variant="body1">
                                Selamat data telah terverifikasi! Silakan lengkapi data profil dan akun Anda untuk menyelesaikan pendaftaran PPKPM.
                            </Typography>
                        </Paper>
                    </Box>

                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            {/* Kiri : Data Pribadi & Akademik */}
                            <Grid item xs={12} md={7}>
                                <Card elevation={0} sx={{ borderRadius: 3, border: "1px solid #e5e7eb", mb: 3 }}>
                                    <CardContent className="space-y-6">
                                        <Typography variant="h6" sx={{ borderBottom: "2px solid #008a01", pb: 1, width: "fit-content" }}>
                                            Data Pribadi & Akademik
                                        </Typography>

                                        <Grid container spacing={2}>
                                            <Grid item xs={12} md={6}>
                                                <TextField label="Nama Lengkap" fullWidth disabled value={data.name} variant="outlined" />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <TextField label="NIM" fullWidth disabled value={data.nim} variant="outlined" />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <FormControl fullWidth>
                                                    <InputLabel>Jenis Kelamin</InputLabel>
                                                    <Select value={data.jk} label="Jenis Kelamin" onChange={(e) => setData("jk", e.target.value)}>
                                                        <MenuItem value="L">Laki-laki</MenuItem>
                                                        <MenuItem value="P">Perempuan</MenuItem>
                                                    </Select>
                                                </FormControl>
                                                <InputError message={errors.jk} />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <TextField label="Nomor WhatsApp" fullWidth value={data.hp} onChange={(e) => setData("hp", e.target.value)} placeholder="08xxxxxxxxxx" />
                                                <InputError message={errors.hp} />
                                            </Grid>

                                            <Grid item xs={12} md={12}>
                                                <TextField label="Program Studi" fullWidth disabled value={data.program_studi} variant="outlined" />
                                            </Grid>

                                            <Grid item xs={12} md={4}>
                                                <TextField label="Semester" type="number" fullWidth value={data.semester} onChange={(e) => setData("semester", e.target.value)} />
                                                <InputError message={errors.semester} />
                                            </Grid>
                                            <Grid item xs={12} md={4}>
                                                <TextField label="IPK Terakhir" type="number" step="0.01" fullWidth value={data.ipk} onChange={(e) => setData("ipk", e.target.value)} />
                                                <InputError message={errors.ipk} />
                                            </Grid>
                                            <Grid item xs={12} md={4}>
                                                <FormControl fullWidth>
                                                    <InputLabel>Nilai Micro Teaching</InputLabel>
                                                    <Select value={data.nilai_micro_teaching} label="Nilai Micro Teaching" onChange={(e) => setData("nilai_micro_teaching", e.target.value)}>
                                                        {["A", "A-", "B+", "B", "B-", "C+", "C"].map(n => <MenuItem key={n} value={n}>{n}</MenuItem>)}
                                                    </Select>
                                                </FormControl>
                                                <InputError message={errors.nilai_micro_teaching} />
                                            </Grid>

                                            <Grid item xs={12}>
                                                <FormControl fullWidth>
                                                    <InputLabel>Cluster Kegiatan</InputLabel>
                                                    <Select value={data.cluster_kegiatan} label="Cluster Kegiatan" onChange={(e) => setData("cluster_kegiatan", e.target.value)}>
                                                        <MenuItem value="PPKPM (PPL + KPM)">PPKPM (PPL + KPM)</MenuItem>
                                                        <MenuItem value="PPL">PPL</MenuItem>
                                                        <MenuItem value="KPM">KPM</MenuItem>
                                                    </Select>
                                                </FormControl>
                                                <InputError message={errors.cluster_kegiatan} />
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>

                                <Card elevation={0} sx={{ borderRadius: 3, border: "1px solid #e5e7eb", mb: 3 }}>
                                    <CardContent>
                                        <Typography variant="h6" sx={{ borderBottom: "2px solid #008a01", pb: 1, width: "fit-content", mb: 2 }}>
                                            Informasi Alamat
                                        </Typography>

                                        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                                            <Tabs value={addressTab} onChange={handleAddressTabChange}>
                                                <Tab icon={<Home sx={{ fontSize: 20 }} />} iconPosition="start" label="Alamat Asal" />
                                                <Tab icon={<LocationOn sx={{ fontSize: 20 }} />} iconPosition="start" label="Alamat Sekarang" />
                                            </Tabs>
                                        </Box>

                                        <CustomTabPanel value={addressTab} index={0}>
                                            <Grid container spacing={2}>
                                                <Grid item xs={12}>
                                                    <TextField label="Alamat Lengkap (Jalan/Desa)" fullWidth multiline rows={2} value={data.alamat_asal} onChange={(e) => setData("alamat_asal", e.target.value)} />
                                                    <InputError message={errors.alamat_asal} />
                                                </Grid>
                                                <Grid item xs={12} md={6}>
                                                    <Autocomplete
                                                        options={listOfProvincies}
                                                        getOptionLabel={(opt) => opt.nama}
                                                        value={provinceAsal}
                                                        onChange={(e, v) => setProvinceAsal(v)}
                                                        renderInput={(p) => <TextField {...p} label="Provinsi" />}
                                                    />
                                                </Grid>
                                                <Grid item xs={12} md={6}>
                                                    <Autocomplete
                                                        options={provinceAsal ? kabupaten(provinceAsal.kode) : []}
                                                        getOptionLabel={(opt) => opt.nama}
                                                        value={regencyAsal}
                                                        onChange={(e, v) => setRegencyAsal(v)}
                                                        disabled={!provinceAsal}
                                                        renderInput={(p) => <TextField {...p} label="Kabupaten" />}
                                                    />
                                                </Grid>
                                                <Grid item xs={12} md={6}>
                                                    <Autocomplete
                                                        options={regencyAsal ? kecamatan(regencyAsal.kode) : []}
                                                        getOptionLabel={(opt) => opt.nama}
                                                        value={subDistrictAsal}
                                                        onChange={(e, v) => setSubDistrictAsal(v)}
                                                        disabled={!regencyAsal}
                                                        renderInput={(p) => <TextField {...p} label="Kecamatan" />}
                                                    />
                                                </Grid>
                                                <Grid item xs={12} md={6}>
                                                    <Autocomplete
                                                        options={subDistrictAsal ? desa(subDistrictAsal.kode) : []}
                                                        getOptionLabel={(opt) => opt.nama}
                                                        value={villageAsal}
                                                        onChange={(e, v) => setVillageAsal(v)}
                                                        disabled={!subDistrictAsal}
                                                        renderInput={(p) => <TextField {...p} label="Desa" />}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </CustomTabPanel>

                                        <CustomTabPanel value={addressTab} index={1}>
                                            <Grid container spacing={2}>
                                                <Grid item xs={12} md={6}>
                                                    <Autocomplete
                                                        options={listOfProvincies}
                                                        getOptionLabel={(opt) => opt.nama}
                                                        value={provinceNow}
                                                        onChange={(e, v) => setProvinceNow(v)}
                                                        renderInput={(p) => <TextField {...p} label="Provinsi" />}
                                                    />
                                                </Grid>
                                                <Grid item xs={12} md={6}>
                                                    <Autocomplete
                                                        options={provinceNow ? kabupaten(provinceNow.kode) : []}
                                                        getOptionLabel={(opt) => opt.nama}
                                                        value={regencyNow}
                                                        onChange={(e, v) => setRegencyNow(v)}
                                                        disabled={!provinceNow}
                                                        renderInput={(p) => <TextField {...p} label="Kabupaten" />}
                                                    />
                                                </Grid>
                                                <Grid item xs={12} md={6}>
                                                    <Autocomplete
                                                        options={regencyNow ? kecamatan(regencyNow.kode) : []}
                                                        getOptionLabel={(opt) => opt.nama}
                                                        value={subDistrictNow}
                                                        onChange={(e, v) => setSubDistrictNow(v)}
                                                        disabled={!regencyNow}
                                                        renderInput={(p) => <TextField {...p} label="Kecamatan" />}
                                                    />
                                                </Grid>
                                                <Grid item xs={12} md={6}>
                                                    <Autocomplete
                                                        options={subDistrictNow ? desa(subDistrictNow.kode) : []}
                                                        getOptionLabel={(opt) => opt.nama}
                                                        value={villageNow}
                                                        onChange={(e, v) => setVillageNow(v)}
                                                        disabled={!subDistrictNow}
                                                        renderInput={(p) => <TextField {...p} label="Desa" />}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </CustomTabPanel>
                                    </CardContent>
                                </Card>
                            </Grid>

                            {/* Kanan : Akun & Berkas */}
                            <Grid item xs={12} md={5}>
                                <Card elevation={0} sx={{ borderRadius: 3, border: "1px solid #e5e7eb", mb: 3, bgcolor: "primary.50" }}>
                                    <CardContent className="space-y-4">
                                        <Typography variant="h6" sx={{ color: "primary.main", fontWeight: "bold" }}>Data Akun</Typography>
                                        <TextField label="Email Kampus" fullWidth value={data.email_kampus} onChange={(e) => setData("email_kampus", e.target.value)} />
                                        <InputError message={errors.email_kampus} />

                                        <FormControl variant="outlined" fullWidth>
                                            <InputLabel>Password</InputLabel>
                                            <OutlinedInput
                                                type={showPassword ? "text" : "password"}
                                                value={data.password}
                                                onChange={(e) => setData("password", e.target.value)}
                                                endAdornment={
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                }
                                                label="Password"
                                            />
                                            <InputError message={errors.password} />
                                        </FormControl>

                                        <FormControl variant="outlined" fullWidth>
                                            <InputLabel>Konfirmasi Password</InputLabel>
                                            <OutlinedInput
                                                type={showPassword ? "text" : "password"}
                                                value={data.password_confirmation}
                                                onChange={(e) => setData("password_confirmation", e.target.value)}
                                                label="Konfirmasi Password"
                                            />
                                            <InputError message={errors.password_confirmation} />
                                        </FormControl>
                                    </CardContent>
                                </Card>

                                <Typography variant="h6" className="mb-3 px-2">Unggah Berkas</Typography>

                                <FileUploadSection
                                    type="link_transkrip_nilai"
                                    file={data.link_transkrip_nilai}
                                    title="Transkrip Nilai"
                                    description="Unggah transkrip nilai terakhir (PDF, Max 500KB)"
                                    icon={Description}
                                    error={errors.link_transkrip_nilai}
                                />

                                <FileUploadSection
                                    type="link_surat_pernyataan"
                                    file={data.link_surat_pernyataan}
                                    title="Surat Pernyataan"
                                    description="Surat Pernyataan Ka Prodi (PDF, Max 500KB)"
                                    icon={Assignment}
                                    error={errors.link_surat_pernyataan}
                                />

                                <FileUploadSection
                                    type="link_surat_kesiapan"
                                    file={data.link_surat_kesiapan}
                                    title="Surat Kesiapan"
                                    description="Surat Kesiapan Mahasiswa (PDF, Max 500KB)"
                                    icon={AssignmentInd}
                                    error={errors.link_surat_kesiapan}
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    fullWidth
                                    size="large"
                                    disabled={processing}
                                    sx={{ mt: 2, py: 2, borderRadius: 3, fontWeight: "bold" }}
                                >
                                    {processing ? "Memproses..." : "Selesaikan Pendaftaran"}
                                </Button>

                                <div className="text-center mt-4">
                                    <p className="text-sm">
                                        Sudah punya akun? <Link href={route("login")} className="text-primary-main font-bold hover:underline">Login di sini</Link>
                                    </p>
                                </div>
                            </Grid>
                        </Grid>
                    </form>
                </div>
            </main>

            <ButtomFooter />
        </ThemeProvider>
    );
}
