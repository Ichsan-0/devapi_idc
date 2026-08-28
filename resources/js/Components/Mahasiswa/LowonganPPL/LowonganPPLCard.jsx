import { router } from "@inertiajs/react";
import { Button } from "@mui/material";
import React from "react";
import { FaBuilding } from "react-icons/fa6";

const LowonganPPLCard = ({ppl, index, locationDetails, maxRadius}) => {
    return (
        <div
            key={`${ppl.id} - ${index}`}
            className="flex w-full bg-white ring-1 ring-gray-200 rounded-md py-5 px-3"
        >
            <div className="flex w-full justify-between items-start">
                <div className="flex w-full flex-col">
                    <div className="flex flex-row gap-x-2 items-start text-sm text-gray-600">
                        <FaBuilding className="text-primary mt-1 shrink-0" />
                        <div className="flex flex-col">
                            <span className="font-semibold text-gray-800">
                                {/* {ppl?.nama_prodi ? `PPL ${ppl.nama_prodi}` : ppl?.nama_lowongan} */}
                                {ppl?.nama_lowongan}
                            </span>
                            <span className="text-gray-600">
                                {ppl?.nama_sekolah}
                            </span>
                    <p className="text-xs text-gray-500">{locationDetails}</p>
                        </div>
                    </div>

                    {ppl?.distance !== undefined && ppl?.distance !== null && (
                        <p className="text-xs font-medium text-primary mt-1">
                            Jarak dari lokasi Anda: <span className="font-bold">{parseFloat(ppl.distance).toFixed(1)} KM</span>
                        </p>
                    )}

                    <div className="flex flex-row gap-x-2 w-full mt-3">
                        <p className="flex px-2 py-1 w-fit  rounded-md bg-tertiary/30 text-tertiary ">
                            Kuota{" "}
                            <span className="font-bold  ml-2">
                                {ppl?.quota}
                            </span>
                        </p>
                        <p className="flex px-2 py-1 w-fit  rounded-md bg-yellow-600/30 text-yellow-800 ">
                            Terisi{" "}
                            <span className="font-bold  ml-2">
                                {ppl?.terisi}
                            </span>
                        </p>
                    </div>
                </div>
                <div>
                    <Button
                        size="small"
                        disableElevation
                        variant="contained"
                        onClick={(e) => {
                            e.preventDefault();

                            router.visit(`/ppl-vacancies/detail/${ppl.id_ppl}`);
                        }}
                        sx={{
                            color: "white",
                            textTransform: "capitalize",
                        }}
                    >
                        Lihat
                    </Button>
                </div>
            </div>
            <div></div>
        </div>
    );
};

export default LowonganPPLCard;
