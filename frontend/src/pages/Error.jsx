import React from 'react';
import { AlertTriangle } from 'lucide-react';

const Error = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md">
                <img src="/logo-macedo.png" alt="Macedo Parafusos" className="h-12 mx-auto mb-6 object-contain" />
                <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-gray-800 mb-2">Acesso Negado</h1>
                <p className="text-gray-600">
                    Esta loja só pode ser acessada através do portal de compras da sua empresa (Punchout).
                </p>
            </div>
        </div>
    );
};

export default Error;
