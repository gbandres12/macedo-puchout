import React from 'react';
import { ShieldAlert, ArrowRight, ExternalLink, HardHat } from 'lucide-react';

const Error = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-macedo-gray p-4 font-sans">
            <div className="bg-white p-12 rounded-[2.5rem] shadow-premium text-center max-w-lg border border-gray-100 relative overflow-hidden">
                {/* Decorative element */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-macedo-blue via-macedo-orange to-macedo-blue" />

                <img src="/logo-macedo.png" alt="Macedo Parafusos" className="h-16 mx-auto mb-10 object-contain brightness-90" />

                <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
                    <ShieldAlert className="w-12 h-12 text-red-500" />
                </div>

                <h1 className="text-3xl font-black text-macedo-blue mb-4 uppercase tracking-tighter">Sessão Não Localizada</h1>

                <p className="text-macedo-slate font-medium mb-8 leading-relaxed">
                    Para garantir a conformidade e os preços negociados, o portal <span className="text-macedo-blue font-bold text-lg">Macedo Industrial</span> deve ser acessado exclusivamente via integração
                    <span className="bg-macedo-blue/5 text-macedo-blue px-2 py-0.5 rounded font-bold ml-1">Coupa PunchOut</span>.
                </p>

                <div className="bg-macedo-gray rounded-2xl p-6 mb-8 text-left border border-gray-200">
                    <h4 className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest mb-4">
                        <ArrowRight className="w-4 h-4 text-macedo-orange" /> Passo a Passo para Acesso
                    </h4>
                    <ul className="space-y-3 text-sm font-bold text-macedo-blue">
                        <li className="flex items-start gap-2">
                            <span className="bg-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-sm shrink-0 border border-gray-100">1</span>
                            <span>Acesse o módulo de Compras no seu ERP/Coupa.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="bg-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-sm shrink-0 border border-gray-100">2</span>
                            <span>Selecione o fornecedor "Macedo Parafusos".</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="bg-white w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-sm shrink-0 border border-gray-100">3</span>
                            <span>Clique em "Open Catalog" para ser autenticado.</span>
                        </li>
                    </ul>
                </div>

                <div className="flex flex-col gap-4">
                    <a
                        href="/admin"
                        className="text-xs font-black text-gray-300 hover:text-macedo-orange uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                    >
                        <HardHat className="w-4 h-4" /> Acesso Administrativo
                    </a>

                    <button
                        onClick={() => window.location.reload()}
                        className="w-full bg-macedo-blue hover:bg-black text-white font-black py-4 rounded-xl flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl"
                    >
                        Tentar Novamente
                    </button>
                </div>

                <p className="mt-8 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                    Macedo S.A. | Divisão B2B High-Performance
                </p>
            </div>
        </div>
    );
};

export default Error;
