import Badge from "@/Components/Badge";
import Button from "@/Components/Button";
import Search from "@/Components/Search";
import Select from "@/Components/Select";
import { usePage } from "@inertiajs/react";
import React, { useEffect, useState } from "react";
import { PiSortAscending, PiSortDescending } from "react-icons/pi";

const MahasiswaApiTable = () => {
    // Get prop from Inertia
    const { mahasiswa } = usePage().props;

    // Ensure data is array
    const initialData = Array.isArray(mahasiswa)
        ? mahasiswa
        : (mahasiswa?.data || []);

    const [loading, setLoading] = useState(false);
    const [data, setData] = useState(initialData);
    const [paginatedData, setPaginatedData] = useState([]);

    // Pagination & Search State
    const [currentPage, setCurrentPage] = useState(1);
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [searchKey, setSearchKey] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [sortKey, setSortKey] = useState(null);
    const [sortDir, setSortDir] = useState("asc");

    // Client-side Filtering & Pagination Effect
    useEffect(() => {
        let processedData = [...initialData];

        // 1. Search
        if (searchKey) {
            const lowerSearch = searchKey.toLowerCase();
            processedData = processedData.filter(item =>
                (item.attributes?.nama && item.attributes.nama.toLowerCase().includes(lowerSearch)) ||
                (item.attributes?.nim && item.attributes.nim.toLowerCase().includes(lowerSearch)) ||
                (item.attributes?.prodi && item.attributes.prodi.toLowerCase().includes(lowerSearch))
            );
        }

        // 2. Sorting
        if (sortKey) {
            processedData.sort((a, b) => {
                const valA = a.attributes?.[sortKey] ? a.attributes[sortKey].toString().toLowerCase() : "";
                const valB = b.attributes?.[sortKey] ? b.attributes[sortKey].toString().toLowerCase() : "";
                if (valA < valB) return sortDir === "asc" ? -1 : 1;
                if (valA > valB) return sortDir === "asc" ? 1 : -1;
                return 0;
            });
        }

        // 3. Pagination
        const indexOfLast = currentPage * entriesPerPage;
        const indexOfFirst = indexOfLast - entriesPerPage;

        setData(processedData); // Store filtered data for total count
        setPaginatedData(processedData.slice(indexOfFirst, indexOfLast));

    }, [initialData, searchKey, sortKey, sortDir, currentPage, entriesPerPage]);


    const handleEntriesChange = (v) => {
        setEntriesPerPage(parseInt(v));
        setCurrentPage(1);
    };

    const handleSearchChange = (e) => {
        setSearchInput(e.target.value);
        // Debounce simple
        setTimeout(() => {
            setSearchKey(e.target.value);
            setCurrentPage(1);
        }, 500);
    };

    const sortBy = (key) => {
        if (sortKey === key) {
            setSortDir(sortDir === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setSortDir("asc");
        }
    };

    const sortIcon = (key) =>
        key === sortKey ? (
            sortDir === "asc" ? (
                <PiSortAscending className="ml-1 h-4 w-4 inline" />
            ) : (
                <PiSortDescending className="ml-1 h-4 w-4 inline" />
            )
        ) : null;

    const totalEntries = data.length;
    const totalPages = Math.ceil(totalEntries / entriesPerPage);

    const renderPageButtons = () => {
        const buttons = [];
        // Simple pagination logic
        for (let i = 1; i <= totalPages; i++) {
            // Show first, last, current, and neighbours
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                buttons.push(
                    <button
                        key={i}
                        onClick={() => setCurrentPage(i)}
                        className={`inline-flex px-4 py-2 text-sm items-center justify-center gap-2 rounded-lg transition ${i === currentPage
                            ? "bg-brand-500 text-white hover:bg-brand-600"
                            : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300"
                            }`}
                    >
                        {i}
                    </button>
                );
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                buttons.push(<span key={`ellipsis-${i}`} className="px-2">...</span>);
            }
        }
        return buttons;
    };

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="flex flex-col">
                <div className="p-5 flex flex-col md:flex-row gap-y-3 justify-between">
                    <div className="flex items-center gap-2 text-gray-500">
                        <span>Show</span>
                        <Select
                            showPlaceHolder={false}
                            options={["10", "25", "50", "100"].map((v) => ({
                                value: v,
                                label: v,
                            }))}
                            defaultValue={entriesPerPage}
                            onChange={handleEntriesChange}
                        />
                        <span>entries</span>
                    </div>
                    <div className="flex justify-end gap-x-2">
                        <Search
                            value={searchInput}
                            onChange={handleSearchChange}
                            placeholder="Cari NIM/Nama..."
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="border-b border-gray-100 bg-gray-50/50">
                            <tr>
                                <th className="px-5 py-3 text-xs font-medium text-gray-500 text-left">No</th>
                                <th className="px-5 py-3 text-xs cursor-pointer font-medium text-gray-500 text-left" onClick={() => sortBy("nim")}>
                                    NIM {sortIcon("nim")}
                                </th>
                                <th className="px-5 py-3 text-xs cursor-pointer font-medium text-gray-500 text-left" onClick={() => sortBy("nama")}>
                                    Nama {sortIcon("nama")}
                                </th>
                                <th className="px-5 py-3 text-xs cursor-pointer font-medium text-gray-500 text-left" onClick={() => sortBy("prodi")}>
                                    Prodi {sortIcon("prodi")}
                                </th>
                                <th className="px-5 py-3 text-xs cursor-pointer font-medium text-gray-500 text-left" onClick={() => sortBy("angkatan")}>
                                    Angkatan {sortIcon("angkatan")}
                                </th>
                                <th className="px-5 py-3 text-xs cursor-pointer font-medium text-gray-500 text-left" onClick={() => sortBy("status")}>
                                    Status {sortIcon("status")}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginatedData.length > 0 ? (
                                paginatedData.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition">
                                        <td className="px-5 py-3 text-sm text-gray-600">
                                            {(currentPage - 1) * entriesPerPage + idx + 1}
                                        </td>
                                        <td className="px-5 py-3 text-sm text-gray-600 font-medium">{row.attributes?.nim || "-"}</td>
                                        <td className="px-5 py-3 text-sm text-gray-600">{row.attributes?.nama || "-"}</td>
                                        <td className="px-5 py-3 text-sm text-gray-600">{row.attributes?.program_studi || "-"}</td>
                                        <td className="px-5 py-3 text-sm text-gray-600">{row.attributes?.angkatan || "-"}</td>
                                        <td className="px-5 py-3 text-sm">
                                            <Badge color={row.attributes?.status === 'Aktif' ? 'success' : 'warning'}>
                                                {row.attributes?.status || "Unknown"}
                                            </Badge>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-5 py-8 text-center text-gray-500">
                                        Tidak ada data mahasiswa ditemukan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-5 flex flex-col md:flex-row gap-y-3 justify-between items-center bg-gray-50/50 border-t border-gray-100">
                    <span className="text-sm text-gray-500">
                        Showing {(currentPage - 1) * entriesPerPage + 1} to {Math.min(currentPage * entriesPerPage, totalEntries)} of {totalEntries} entries
                    </span>
                    <div className="flex gap-x-2">
                        <Button
                            variant="outline"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                            size="sm"
                        >
                            Previous
                        </Button>
                        {renderPageButtons()}
                        <Button
                            variant="outline"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            size="sm"
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MahasiswaApiTable;
