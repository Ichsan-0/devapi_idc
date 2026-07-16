import React from 'react';
import { Head } from '@inertiajs/react';

export default function Index({ mahasiswa }) {
    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <Head title="Test API Mahasiswa" />

            <div className="max-w-7xl mx-auto">
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                    <h1 className="text-2xl font-bold mb-4 text-gray-800">Data Mahasiswa (API Test)</h1>

                    <div className="mb-4 bg-yellow-50 border-l-4 border-yellow-400 p-4">
                        <div className="flex">
                            <div className="ml-3">
                                <p className="text-sm text-yellow-700">
                                    Ini adalah tampilan debug. Data di bawah ini adalah respons mentah dari API Sevima.
                                    Silakan periksa struktur datanya (nama field, dll) untuk menyesuaikan tampilan tabel nantinya.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-800 rounded-lg p-4 overflow-x-auto">
                        <pre className="text-green-400 text-xs sm:text-sm font-mono">
                            {JSON.stringify(mahasiswa, null, 2)}
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    );
}
