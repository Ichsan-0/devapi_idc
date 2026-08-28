import { useMemo } from "react";
import { kabupaten, kecamatan, desa } from "daftar-wilayah-indonesia";
import LowonganPPLCard from "./LowonganPPLCard";
import LowonganKPMSkeleton from "../LowonganKPM/LowonganKPMCardSkeleton";

export default function LowonganList({ data, loading, maxRadius }) {
    // Pre-cache kabupaten Aceh ("11")
    const kabupatenMap = useMemo(() => {
        const list = kabupaten("11");
        return Object.fromEntries(list.map((item) => [item.kode, item.nama]));
    }, []);

    // Pre-cache semua kecamatan dari semua regency dalam data
    const kecamatanMap = useMemo(() => {
        const map = {};
        data.forEach((ppl) => {
            if (ppl.regency && !map[ppl.regency]) {
                const list = kecamatan(ppl.regency);
                list.forEach((item) => {
                    map[item.kode] = item.nama;
                });
            }
        });
        return map;
    }, [data]);

    // Pre-cache semua desa dari semua sub_district dalam data
    const desaMap = useMemo(() => {
        const map = {};
        data.forEach((ppl) => {
            if (ppl.sub_district && !map[ppl.sub_district]) {
                const list = desa(ppl.sub_district);
                list.forEach((item) => {
                    map[item.kode] = item.nama;
                });
            }
        });
        return map;
    }, [data]);

    // Optimized getLocationDetails
    const getLocationDetails = (ppl) => {
        const kab = kabupatenMap[ppl.regency] || "";
        const kec = kecamatanMap[ppl.sub_district] || "";
        const des = desaMap[ppl.village] || "";
        return `${kab}, ${kec}, ${des}`;
    };

    // Split data into Recommended and Others
    const { recommended, others } = useMemo(() => {
        const rec = [];
        const oth = [];
        const radiusLimit = parseFloat(maxRadius) || 10;

        data.forEach((ppl) => {
            if (ppl.distance !== undefined && ppl.distance !== null && parseFloat(ppl.distance) <= radiusLimit) {
                rec.push(ppl);
            } else {
                oth.push(ppl);
            }
        });
        return { recommended: rec, others: oth };
    }, [data, maxRadius]);

    if (loading) {
        return (
            <div className="flex flex-col gap-y-3">
                {[...Array(10)].map((_, i) => <LowonganKPMSkeleton key={i} />)}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-y-6">
            {/* Section Rekomendasi */}
            {recommended.length > 0 && (
                <div className="flex flex-col gap-y-3 p-4 bg-green-50/30 border-2 border-dashed border-green-200 rounded-xl">
                    <div className="flex items-center gap-2 px-1">
                        <h3 className="font-bold text-green-800 text-sm uppercase tracking-wider">
                            Lokasi Terdekat Untuk Anda
                        </h3>
                    </div>
                    <div className="flex flex-col gap-y-3">
                        {recommended.map((ppl, index) => (
                            <LowonganPPLCard
                                key={ppl.id}
                                ppl={ppl}
                                index={index}
                                locationDetails={getLocationDetails(ppl)}
                                maxRadius={maxRadius}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Section Lainnya */}
            {(others.length > 0 || recommended.length === 0) && (
                <div className="flex flex-col gap-y-3">
                    {recommended.length > 0 && others.length > 0 && (
                        <h3 className="font-bold text-gray-500 text-sm uppercase tracking-wider px-1 mt-2">
                            Lokasi Lainnya
                        </h3>
                    )}
                    <div className="flex flex-col gap-y-3">
                        {others.map((ppl, index) => (
                            <LowonganPPLCard
                                key={ppl.id}
                                ppl={ppl}
                                index={index}
                                locationDetails={getLocationDetails(ppl)}
                                maxRadius={maxRadius}
                            />
                        ))}
                    </div>
                </div>
            )}

            {data.length === 0 && !loading && (
                <div className="py-10 text-center text-gray-500 italic">
                    Tidak ada lowongan yang ditemukan.
                </div>
            )}
        </div>
    );
}
