import Button from "@/Components/Button";
import DynamicModal from "@/Components/DynamicModal";

import LoaderOnButton from "@/Components/LoaderOnButtn";
import Search from "@/Components/Search";
import { config } from "@/config/config";
import { useConfirmationModal, useModal } from "@/Hooks/useModal";
import { PlusIcon } from "@heroicons/react/24/outline";
import axios from "axios";
import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { PiSortAscending, PiSortDescending } from "react-icons/pi";
import { FaRegTrashCan } from "react-icons/fa6";
import { TfiPencil } from "react-icons/tfi";
import DynamicModalConf from "@/Components/DynamicModalConf";
import { desa, kabupaten, kecamatan } from "daftar-wilayah-indonesia";
import {
    Autocomplete,
    CircularProgress,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
} from "@mui/material";
import { Link, usePage } from "@inertiajs/react";
import { useRef } from "react";
import SelectCustom from "@/Components/Select";
import EditLamaranKPM from "../PopUps/EditLamaranKPM";


const MahasiswaKPMPerdesaTable = () => {
    const [loading, setLoading] = useState(false);
    const { openModal, closeModal, isOpen } = useModal();
    const { openModalConf, closeModalConf, isOpenConf } =
        useConfirmationModal();

    const modalA = useModal();

    const { props } = usePage();
    const x = props.id;

    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(5);
    const [totalEntries, setTotalEntries] = useState(null);
    const [totalPages, setTotalPages] = useState(null);
    const [validationError, setValidationError] = useState(null);
    const [searchKey, setSearchKey] = useState(null);
    const [searchInput, setSearchInput] = useState(null);
    const [selectedData, setSelectedData] = useState(null);
    const [selectedPelamar, setSelectedPelamar] = useState(null);

    const [data, setData] = useState([]);
    const [sortKey, setSortKey] = useState(null);
    const [sortDir, setSortDir] = useState(null);
    const [studentName, setStudentName] = useState(null);
    const [studentNim, setStudentNim] = useState(null);
    const [selectedTempatKPM, setSelectedTempatKPM] = useState(null);
    const [tempatKPM, setTempatKPM] = useState(null || []);
    const [daftarMahasiswa, setDaftarMahasiswa] = useState([]);
    const [selectedStudnet, setSelectedStudent] = useState(null);
    const [allStudent, setAllStudent] = useState([]);
    const [studentSearchQuery, setStudentSearchQueary] = useState(null);
    const [open, setOpen] = useState(false);
    const [daftarProdi, setDaftarProdi] = useState([]);
    const [selectedProdiId, setSelectedProdiId] = useState("");
    const [studentSearchPage, setStudentSearchPage] = useState(1);

    const debounceRef = useRef(null);

    const [formData, setFormData] = useState({
        username_mahasiswa: "",
        keterangan: "",
        status: "",
        id_desa: "",
    });

    const sortIcon = (key) =>
        key === sortKey ? (
            sortDir === "asc" ? (
                <PiSortAscending className="ml-1 h-4 w-4 inline" />
            ) : (
                <PiSortDescending className="ml-1 h-4 w-4 inline" />
            )
        ) : null;

    const handleEntriesChange = (v) => {
        setEntriesPerPage(parseInt(v));
        setCurrentPage(1);
    };

    useEffect(() => {
        if (selectedTempatKPM) {
            setFormData({ ...formData, id_desa: selectedTempatKPM.id });
            console.log('Current Location Stats:', {
                terisi: selectedTempatKPM.terisi,
                quota: selectedTempatKPM.qouta
            });
        }
    }, [selectedTempatKPM]);

    useEffect(() => {
        const totalCount = daftarMahasiswa?.total ?? 0;
        const totalPageCount = daftarMahasiswa?.last_page ?? 0;

        setTotalEntries(totalCount);
        setTotalPages(totalPageCount);
    }, [daftarMahasiswa]);

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const payload = new FormData();
            payload.append("username_mahasiswa", formData.username_mahasiswa);
            payload.append("id_desa", formData.id_desa);
            payload.append("keterangan", formData.keterangan);
            payload.append("status", formData.status);

            await axios.post(`${config.base_url}/api/kpm/lamaran`, payload, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            setLoading(false);

            await getMahasiswa();
            closeModal();
        } catch (error) {
            if (error.response?.status === 422) {
                setValidationError(error.response.data.errors);
            }
            setLoading(false);
        }
    };

    const sortBy = (key) => {
        if (sortKey === key) {
            if (sortDir === "asc") {
                setSortDir("desc");
            } else if (sortDir === "desc") {
                setSortKey(null);
                setSortDir(null);
            } else {
                setSortDir("asc");
            }
        } else {
            setSortKey(key);
            setSortDir("asc");
        }

        setCurrentPage(1);
    };

    const handleDelete = (id) => {
        console.log('conf delete');
        openModalConf();
        setSelectedData(id);
    };

    const deleteData = async (id) => {
        try {
            setLoading(true);
            const response = await axios.delete(
                `${config.base_url}/api/kpm/lamaran`,
                {
                    withCredentials: true,
                    headers: {
                        Accept: "application/json",
                    },
                    params:{
                        idLamaran : selectedData
                    }
                }
            );
        } catch (error) {
            setLoading(false);
        } finally {
            setSelectedData(null);
            getMahasiswa();
        }
    };

    const getTempatKPM = async () => {
        try {
            const res = await axios.get(`${config.base_url}/api/tempatkpm/${x}`);
            setSelectedTempatKPM(res.data?.data || null);
        } catch (e) {
            console.log("Error fetching location detail:", e);
        }
    };

    const getMahasiswa = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                `${config.base_url}/api/tempatkpm/mahasiswa`,
                {
                    params: {
                        id_tempat_kpm: x,
                        page: currentPage,
                        entries_per_page: entriesPerPage,
                        sort_key: sortKey,
                        sort_dir: sortDir,
                        search_key: searchKey,
                    },
                }
            );
            setDaftarMahasiswa(response.data.data);
        } catch (error) {
            setLoading(false);
        } finally {
            setLoading(false);
        }
    };

    const fetchProdi = async () => {
        try {
            const response = await axios.get(`${config.base_url}/api/prodi`);
            setDaftarProdi(response.data.data || []);
        } catch (error) {
            console.error("Error fetching prodi:", error);
        }
    };

    const fetchStudent = async (page = 1) => {
        setLoading(true);
        try {
            const params = {
                search: studentSearchQuery || "",
                prodi_id: selectedProdiId || "",
                id_tempat_kpm: x,
                page: page,
                perPage: 5
            };
            const response = await axios.get(
                `${config.base_url}/api/admin/student`,
                { params }
            );
            setAllStudent(response.data || { data: [] });
            setStudentSearchPage(page);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            fetchStudent(1);
        }, 500);
    }, [studentSearchQuery, selectedProdiId]);

    useEffect(() => {
        // if (daftarMahasiswa?.data?.length > 0) {
        getMahasiswa();
        // }
    }, [currentPage, entriesPerPage, sortKey, sortDir, searchKey]);

    useEffect(() => {
        getTempatKPM();
        getMahasiswa();
        fetchProdi();
        fetchStudent(1);
    }, []);

    const handleSearchChange = (e) => {
        setSearchInput(e.target.value);
        setTimeout(() => {
            setSearchKey(e.target.value);
        }, 2000);
    };
    const renderPageButtons = () => {
        const buttons = [];
        let prevEllipsis = false;
        for (let page = 1; page <= totalPages; page++) {
            const isCurrent = page === currentPage;
            const isEdge = page === 1 || page === totalPages;
            const isNear = Math.abs(page - currentPage) <= 1;
            if (isEdge || isNear) {
                prevEllipsis = false;
                buttons.push(
                    <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`inline-flex px-5 py-3.5 text-sm items-center justify-center gap-2 rounded-lg transition ${
                            isCurrent
                                ? "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600 disabled:bg-brand-300"
                                : "bg-white text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300"
                        }`}
                    >
                        {page}
                    </button>
                );
            } else {
                if (!prevEllipsis) {
                    buttons.push(
                        <span
                            key={`ellipsis-${page}`}
                            className="inline-flex px-5 py-3.5 text-sm items-center justify-center gap-2 text-gray-500"
                        >
                            ...
                        </span>
                    );
                    prevEllipsis = true;
                }
            }
        }
        return buttons;
    };
    const handleDeleteData = (id) => {
        closeModalConf();
        deleteData(selectedData);
    };

    const renderSkeletonRows = () => {
        const skeletonRows = Array.from(
            { length: entriesPerPage },
            (_, idx) => (
                <tr key={`skeleton-${idx}`}>
                    {Array.from({ length: 5 }).map((_, colIdx) => (
                        <td key={colIdx} className="px-4 py-3">
                            <div className="h-4 w-full bg-gray-200 animate-pulse rounded"></div>
                        </td>
                    ))}
                </tr>
            )
        );
        return skeletonRows;
    };

    useEffect(() => {
        console.log("daftar mahasiswa :", daftarMahasiswa);
    }, [daftarMahasiswa]);

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white ">
            <div className="navigation-1 flex flex-col ">
                <div className="navigation-2 p-5 flex flex-col md:flex-row gap-y-3  justify-between">
                    <div className="flex items-center gap-2 text-gray-500">
                        <span>Show</span>
                        <SelectCustom
                            showPlaceHolder={false}
                            options={["5", "10", "50", "100"].map((v) => ({
                                value: v,
                                label: v,
                            }))}
                            defaultValue={entriesPerPage}
                            onChange={handleEntriesChange}
                            className="dark:bg-dark-900"
                        />
                        <span>entries</span>
                    </div>
                    <div className="flex justify-end gap-x-2">
                        <div>
                            <Search
                                value={searchInput}
                                onChange={(e) => handleSearchChange(e)}
                            />
                        </div>

                        <Button 
                            onClick={openModal}
                            disabled={selectedTempatKPM && (parseInt(selectedTempatKPM.terisi) || 0) >= (parseInt(selectedTempatKPM.qouta) || 0)}
                        >
                            {selectedTempatKPM && (parseInt(selectedTempatKPM.terisi) || 0) >= (parseInt(selectedTempatKPM.qouta) || 0)
                                ? "Penuh" 
                                : "Tambah Lamaran"}
                        </Button>
                    </div>
                </div>
                <div className="w-full max-h-[500px] overflow-auto">
                    <table className="min-w-full">
                        <thead className="sticky top-0 z-10 bg-white border-b border-gray-100 dark:border-white/[0.05]">
                            <tr>
                                <th
                                    rowSpan={2}
                                    className="px-5 py-3 text-xs font-medium text-gray-500"
                                >
                                    No
                                </th>
                                <th
                                    rowSpan={2}
                                    className="px-5 py-3 min-w-60 text-xs cursor-pointer font-medium text-gray-500"
                                    onClick={() => sortBy("name")}
                                >
                                    Nama {sortIcon("name")}
                                </th>
                                <th
                                    rowSpan={2}
                                    className="px-5 py-3 min-w-50 text-xs font-medium text-gray-500"
                                    onClick={() => sortBy("nim")}
                                >
                                    NIM {sortIcon("nim")}
                                </th>
                                <th
                                    rowSpan={2}
                                    className="px-5 py-3 min-w-50 text-xs font-medium text-gray-500"
                                    onClick={() => sortBy("prodi")}
                                >
                                    Prodi {sortIcon("prodi")}
                                </th>
                                <th
                                    rowSpan={2}
                                    className="px-5 py-3 min-w-50 text-xs font-medium text-gray-500"
                                    onClick={() => sortBy("jenisKelamin")}
                                >
                                    Jenis Kelamin {sortIcon("jenis_kelamin")}
                                </th>
                                <th
                                    rowSpan={2}
                                    className="px-5 py-3 text-xs font-medium text-gray-500"
                                >
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                            {loading
                                ? renderSkeletonRows()
                                : daftarMahasiswa?.data?.map((row, idx) => (
                                      <tr key={row.id + "-" + idx}>
                                          <td className="px-4 py-3">
                                              {(currentPage - 1) *
                                                  entriesPerPage +
                                                  idx +
                                                  1}
                                          </td>
                                          <td className="px-4 py-3">
                                              {row.name}
                                          </td>
                                          <td className="px-4 py-3">
                                              {row.nim}
                                          </td>

                                          <td className="px-4 py-3">
                                              {row?.prodi}
                                          </td>
                                          <td className="px-4 py-3">
                                              {row?.jenis_kelamin}
                                          </td>

                                          <td className="px-4 py-3">
                                              <div className="flex gap-x-2 items-center justify-center">
                                                  <button
                                                      onClick={() =>
                                                          handleDelete(row.id)
                                                      }
                                                      className="text-gray-500 cursor-pointer hover:text-error-500"
                                                  >
                                                      <FaRegTrashCan />
                                                  </button>
                                                  <button
                                                      //   href={`/admin/kpm/tempatkpm/${row.id}`}
                                                      className="text-gray-500 cursor-pointer hover:text-gray-800"
                                                      onClick={() => {
                                                          setSelectedPelamar(
                                                              row?.id
                                                          );
                                                          modalA.openModal();
                                                      }}
                                                  >
                                                      <TfiPencil />
                                                  </button>
                                              </div>
                                          </td>
                                      </tr>
                                  ))}
                        </tbody>
                    </table>
                </div>

                <div className="navigation-3 p-5 flex flex-col md:flex-row gap-y-3 justify-between">
                    <div className="flex items-center gap-2 text-gray-500">
                        <span>{`Showing ${
                            (currentPage - 1) * entriesPerPage + 1
                        } to ${Math.min(
                            currentPage * entriesPerPage,
                            totalEntries
                        )} of ${totalEntries} entries`}</span>
                    </div>
                    <div className="flex gap-x-4">
                        <Button
                            variant="outline"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                        >
                            Previous
                        </Button>
                        <div className="w-full flex gap-x-2">
                            {renderPageButtons()}
                        </div>
                        <Button
                            variant="outline"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </div>
            <DynamicModal
                className="max-w-[700px] m-4"
                isOpen={isOpen}
                onClose={closeModal}
            >
                <div className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
                    <div className="px-2 pr-14 flex justify-between items-center">
                        <h4 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
                            Tambah Lamaran
                        </h4>
                        <div className="flex items-center gap-4">
                            {selectedTempatKPM && (
                                <div className="flex flex-wrap gap-2 items-center">
                                    {/* Total Quota Badge */}
                                    <div className={`px-3 py-1 rounded-full text-[10px] lg:text-xs font-medium ${
                                        (parseInt(selectedTempatKPM.terisi) || 0) >= (parseInt(selectedTempatKPM.qouta) || 0)
                                            ? "bg-red-100 text-red-600"
                                            : "bg-blue-100 text-blue-600"
                                    }`}>
                                        Total: {selectedTempatKPM.terisi || 0} / {selectedTempatKPM.qouta}
                                    </div>

                                    {/* Male Quota Badge */}
                                    <div className={`px-3 py-1 rounded-full text-[10px] lg:text-xs font-medium ${
                                        (parseInt(selectedTempatKPM.jumlah_pria) || 0) >= (parseInt(selectedTempatKPM.quota_lk) || 0)
                                            ? "bg-rose-100 text-rose-600"
                                            : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                                    }`}>
                                        ♂ Pria: {selectedTempatKPM.jumlah_pria || 0} / {selectedTempatKPM.quota_lk || 0}
                                    </div>

                                    {/* Female Quota Badge */}
                                    <div className={`px-3 py-1 rounded-full text-[10px] lg:text-xs font-medium ${
                                        (parseInt(selectedTempatKPM.jumlah_wanita) || 0) >= (parseInt(selectedTempatKPM.quota_pr) || 0)
                                            ? "bg-rose-100 text-rose-600"
                                            : "bg-pink-50 text-pink-600 border border-pink-100"
                                    }`}>
                                        ♀ Wanita: {selectedTempatKPM.jumlah_wanita || 0} / {selectedTempatKPM.quota_pr || 0}
                                    </div>
                                </div>
                            )}
                            <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div className="mt-7 px-2">
                        {selectedTempatKPM && (parseInt(selectedTempatKPM.terisi) || 0) >= (parseInt(selectedTempatKPM.qouta) || 0) && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-3">
                                <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                <span>Informasi: Kuota penempatan untuk lokasi ini sudah penuh. Anda tidak dapat menambahkan mahasiswa lagi.</span>
                            </div>
                        )}
                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
                                    Cari Mahasiswa (Nama atau NIM)
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                        placeholder="Ketik nama atau NIM..."
                                        value={studentSearchQuery || ""}
                                        onChange={(e) => setStudentSearchQueary(e.target.value)}
                                    />
                                    {loading && (
                                        <div className="absolute right-3 top-2.5">
                                            <CircularProgress size={20} />
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="w-full md:w-64">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-400 mb-2">
                                    Filter Prodi
                                </label>
                                <select
                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                    value={selectedProdiId}
                                    onChange={(e) => setSelectedProdiId(e.target.value)}
                                >
                                    <option value="">Semua Prodi</option>
                                    {daftarProdi.map((prodi) => (
                                        <option key={prodi.id} value={prodi.id}>
                                            {prodi.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="custom-scrollbar max-h-[400px] overflow-y-auto border border-gray-100 rounded-xl dark:border-gray-800">
                            {allStudent?.data?.length > 0 ? (
                                <>
                                    <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-800">
                                        <thead className="bg-gray-50 dark:bg-gray-800/50">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mahasiswa</th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prodi</th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">L/P</th>
                                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-100 dark:bg-gray-900 dark:divide-gray-800">
                                            {allStudent.data.map((student) => (
                                                <tr key={student.nim} className="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                                                    <td className="px-4 py-3">
                                                        <div className="text-sm font-medium text-gray-900 dark:text-white">{student.name}</div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">NIM: {student.nim}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="text-xs text-gray-600 dark:text-gray-400">{student.nama_prodi || "-"}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="text-xs text-gray-600 dark:text-gray-400">{student.jk || "-"}</div>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        {student.is_applied ? (
                                                            <span className="text-xs font-medium text-brand-600 bg-brand-50 px-2 py-1 rounded-md">
                                                                {student.application_status === 'accepted' ? 'Diterima' : 'Sudah Melamar'}
                                                            </span>
                                                        ) : (
                                                            (() => {
                                                                const isTotalFull = (parseInt(selectedTempatKPM?.terisi) || 0) >= (parseInt(selectedTempatKPM?.qouta) || 0);
                                                                const isMaleFull = student.jk === 'Pria' && (parseInt(selectedTempatKPM?.jumlah_pria) || 0) >= (parseInt(selectedTempatKPM?.quota_lk) || 0);
                                                                const isFemaleFull = student.jk === 'Wanita' && (parseInt(selectedTempatKPM?.jumlah_wanita) || 0) >= (parseInt(selectedTempatKPM?.quota_pr) || 0);
                                                                const isGenderFull = isMaleFull || isFemaleFull;

                                                                return (
                                                                    <Button
                                                                        size="sm"
                                                                        disabled={isTotalFull || isGenderFull}
                                                                        onClick={async () => {
                                                                            try {
                                                                                setLoading(true);
                                                                                const payload = new FormData();
                                                                                payload.append("username_mahasiswa", student.nim);
                                                                                payload.append("id_desa", x);
                                                                                payload.append("status", "accepted");
                                                                                payload.append("keterangan", "Ditambahkan oleh Admin");

                                                                                await axios.post(`${config.base_url}/api/kpm/lamaran`, payload);
                                                                                getMahasiswa();
                                                                                getTempatKPM();
                                                                                fetchStudent(studentSearchPage); // Refresh current search results
                                                                            } catch (error) {
                                                                                console.error("Failed to add:", error);
                                                                            } finally {
                                                                                setLoading(false);
                                                                            }
                                                                        }}
                                                                    >
                                                                        {isTotalFull ? "Penuh" : (isGenderFull ? `Penuh (${student.jk})` : "Tambah")}
                                                                    </Button>
                                                                );
                                                            })()
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {allStudent.last_page > 1 && (
                                        <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex justify-center gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                disabled={allStudent.current_page === 1}
                                                onClick={() => fetchStudent(allStudent.current_page - 1)}
                                            >
                                                Prev
                                            </Button>
                                            <span className="text-sm text-gray-500 flex items-center px-2">
                                                {allStudent.current_page} / {allStudent.last_page}
                                            </span>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                disabled={allStudent.current_page === allStudent.last_page}
                                                onClick={() => fetchStudent(allStudent.current_page + 1)}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="p-8 text-center text-gray-500 dark:text-gray-400 text-sm">
                                    {(studentSearchQuery || selectedProdiId) ? "Mahasiswa tidak ditemukan" : "Silahkan cari mahasiswa atau pilih prodi"}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </DynamicModal>
            <DynamicModal
                className="max-w-[700px] m-4"
                isOpen={modalA.isOpen}
                onClose={modalA.closeModal}
            >
                <EditLamaranKPM closeModal={modalA.closeModal} idLamaran={selectedPelamar} tempatKPM={tempatKPM}/>
            </DynamicModal>
            <DynamicModalConf
                className="max-w-[400px] m-4"
                showCloseButton={false}
                isOpen={isOpenConf}
                onClose={closeModalConf}
            >
                <div className="no-scrollbar relative w-full max-w-[700px] overflow-y-auto rounded-3xl bg-white p-4 dark:bg-gray-900 lg:p-11">
                    <div className="px-2 pr-14">
                        <h4 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white/90">
                            Confirmation
                        </h4>
                    </div>
                    <div className="flex flex-col">
                        <div className="custom-scrollbar h-[50px] overflow-y-auto px-2 pb-3">
                            Apakah anda yakin akan menghapus?
                        </div>
                        <div className="flex items-center gap-3 px-2 mt-6 lg:justify-end">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={closeModalConf}
                            >
                                Cancel
                            </Button>
                            <Button
                                disabled={loading}
                                className="relative"
                                size="sm"
                                type="submit"
                                onClick={handleDeleteData}
                            >
                                Oke
                            </Button>
                        </div>
                    </div>
                </div>
            </DynamicModalConf>
        </div>
    );
};

export default MahasiswaKPMPerdesaTable;
