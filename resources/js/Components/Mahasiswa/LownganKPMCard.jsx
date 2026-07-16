import { router } from "@inertiajs/react";
import { Button } from "@mui/material";
import React from "react";

const LownganKPMCard = ({kpm, index, locationDetails, maxRadius}) => {
    const isRecommended = kpm?.distance !== undefined && kpm?.distance !== null && kpm?.distance <= (maxRadius || 10);

    return (
        <div
            key={`${kpm.id}-${index}`}
            className={`group relative flex w-full transition-all duration-300 rounded-2xl p-5 border ${
                isRecommended 
                ? "bg-gradient-to-br from-white to-green-50/30 border-green-200 shadow-sm hover:shadow-md" 
                : "bg-white border-gray-100 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-500/5"
            }`}
        >
            <div className="flex w-full justify-between items-center gap-4">
                <div className="flex flex-col flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <h4 className="font-bold text-lg text-gray-800  transition-colors">
                            {kpm?.name}
                        </h4>

                    </div>
                    
                    <div className="flex items-center gap-2 text-gray-500 mb-3">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <p className="text-xs font-medium truncate max-w-[200px] md:max-w-md">{locationDetails}</p>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-3">

                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-400 font-bold uppercase leading-none">Status Kuota</span>
                                <span className="text-xs font-semibold text-gray-700 mt-2">
                                    {kpm?.terisi} Terisi / {kpm?.qouta} Tersedia
                                </span>
                            </div>
                        </div>

                        {kpm?.distance !== undefined && kpm?.distance !== null && (
                            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${
                                isRecommended ? "bg-green-100/50 border-green-200 text-green-700" : "bg-blue-50 border-blue-100 text-blue-700"
                            }`}>
                                <span className="text-xs font-bold">{parseFloat(kpm.distance).toFixed(1)} KM</span>
                                <span className="text-[9px] font-medium opacity-70 uppercase tracking-wider">dari anda</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="shrink-0">
                    <Button
                        variant="contained"
                        onClick={(e) => {
                            e.preventDefault();
                            router.visit(`/kpm-vacancies/detail/${kpm.id}`);
                        }}
                        sx={{
                            borderRadius: '12px',
                            px: 3,
                            py: 1,
                            fontWeight: 'bold',
                            textTransform: 'none',
                            boxShadow: '0 4px 14px 0 rgba(0,0,0,0.1)',
                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
                            }
                        }}
                    >
                        Detail
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default LownganKPMCard;
