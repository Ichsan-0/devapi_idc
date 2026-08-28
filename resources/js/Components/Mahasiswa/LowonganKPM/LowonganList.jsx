import { useMemo } from "react";
import LownganKPMCard from "@/Components/Mahasiswa/LownganKPMCard";
import LowonganKPMSkeleton from "./LowonganKPMCardSkeleton";
import { kabupaten, kecamatan, desa } from "daftar-wilayah-indonesia";

export default function LowonganList({ data, loading, maxRadius }) {
    // Pre-cache kabupaten Aceh ("11")
    const kabupatenMap = useMemo(() => {
        const list = kabupaten("11");
        return Object.fromEntries(list.map(item => [item.kode, item.nama]));
    }, []);

    // Pre-cache semua kecamatan dari semua regency dalam data
    const kecamatanMap = useMemo(() => {
        const map = {};
        data.forEach((kpm) => {
            if (kpm.regency && !map[kpm.regency]) {
                const list = kecamatan(kpm.regency) || [];
                list.forEach(item => {
                    map[item.kode] = item.nama;
                });
            }
        });
        return map;
    }, [data]);

    // Pre-cache semua desa dari semua sub_district dalam data
    const desaMap = useMemo(() => {
        const map = {};
        data.forEach((kpm) => {
            if (kpm.sub_district && !map[kpm.sub_district]) {
                const list = desa(kpm.sub_district) || [];
                list.forEach(item => {
                    map[item.kode] = item.nama;
                });
            }
        });
        return map;
    }, [data]);

    // Optimized getLocationDetails
    const getLocationDetails = (kpm) => {
        const kab = kabupatenMap[kpm.regency] || "";
        const kec = kecamatanMap[kpm.sub_district] || "";
        const des = desaMap[kpm.village] || "";
        return `${kab}, ${kec}, ${des}`;
    };

    // Split data into Recommended and Others
    const { recommended, others } = useMemo(() => {
        const rec = [];
        const oth = [];
        const radiusLimit = parseFloat(maxRadius) || 10;

        data.forEach((kpm) => {
            if (kpm.distance !== undefined && kpm.distance !== null && parseFloat(kpm.distance) <= radiusLimit) {
                rec.push(kpm);
            } else {
                oth.push(kpm);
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
        <div className="flex flex-col gap-y-10">
            {/* Section Rekomendasi - Premium Look */}
            {recommended.length > 0 && (
                    <div className="">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-3">
                                <div>
                                    <h3 className="font-bold text-gray-800 text-base">
                                        Rekomendasi Untuk Anda
                                    </h3>
                                    <p className="text-[10px] text-green-600 font-medium uppercase tracking-widest">
                                        Dalam Radius {maxRadius} KM
                                    </p>
                                </div>
                            </div>
                            <div className="hidden md:block">
                                <span className="text-[10px] bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold border border-green-200">
                                    {recommended.length} LOKASI DITEMUKAN
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-y-4">
                            {recommended.map((kpm, index) => (
                                <div key={kpm.id} className="transition-all duration-300 hover:scale-[1.01]">
                                    <LownganKPMCard
                                        kpm={kpm}
                                        index={index}
                                        locationDetails={getLocationDetails(kpm)}
                                        maxRadius={maxRadius}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
            )}

            {/* Section Lainnya */}
            {(others.length > 0 || recommended.length === 0) && (
                <div className="flex flex-col gap-y-4">
                    <hr className="border-gray-600" />
                    {recommended.length > 0 && others.length > 0 && (
                        <div className="flex items-center gap-4 px-1">
                            <h3 className="font-bold text-gray-800 text-xs uppercase tracking-[0.2em] whitespace-nowrap">
                                Lokasi Lainnya
                            </h3>
                            <div className="h-[1px] w-full bg-gray-100"></div>
                        </div>
                    )}
                    
                    <div className="flex flex-col gap-y-3">
                        {others.map((kpm, index) => (
                            <LownganKPMCard
                                key={kpm.id}
                                kpm={kpm}
                                index={index}
                                locationDetails={getLocationDetails(kpm)}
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
