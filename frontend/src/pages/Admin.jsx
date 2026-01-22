import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, FileText, Database, CheckCircle, AlertCircle, Edit2, Save, Trash2, History } from 'lucide-react';

const CSVUploader = ({ onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) return;
        setLoading(true);
        setMessage(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post('http://localhost:5000/api/admin/upload-csv', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setMessage({ type: 'success', text: response.data.message });
            onUploadSuccess();
            setFile(null);
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.error || "Erro ao fazer upload." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-8 rounded-2xl shadow-premium border border-gray-100">
            <h3 className="text-xl font-black text-macedo-blue mb-6 flex items-center gap-2">
                <Upload className="w-6 h-6 text-macedo-orange" />
                Upload de Catálogo (CSV)
            </h3>

            <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-macedo-orange transition-colors group">
                <input
                    type="file"
                    id="csv-upload"
                    hidden
                    accept=".csv"
                    onChange={handleFileChange}
                />
                <label htmlFor="csv-upload" className="cursor-pointer flex flex-col items-center">
                    <FileText className="w-12 h-12 text-gray-300 group-hover:text-macedo-orange transition-colors mb-4" />
                    <span className="text-sm font-bold text-gray-500 group-hover:text-macedo-blue">
                        {file ? file.name : "Clique para selecionar ou arraste o arquivo CSV"}
                    </span>
                    <span className="text-[10px] text-gray-400 mt-2 uppercase tracking-widest font-bold">
                        Delimitador sugerido: Ponto e vírgula (;)
                    </span>
                </label>
            </div>

            {message && (
                <div className={`mt-6 p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-macedo-emerald/10 text-macedo-emerald' : 'bg-red-50 text-red-600'
                    }`}>
                    {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    <span className="text-sm font-bold">{message.text}</span>
                </div>
            )}

            <button
                onClick={handleUpload}
                disabled={!file || loading}
                className="w-full mt-6 bg-macedo-blue hover:bg-black text-white font-black py-4 rounded-xl flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Database className="w-5 h-5" />}
                <span>Sincronizar com Supabase</span>
            </button>
        </div>
    );
};

const ProductTable = ({ products, onRefresh }) => {
    return (
        <div className="bg-white rounded-2xl shadow-premium border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-black text-macedo-blue flex items-center gap-2">
                    <Database className="w-6 h-6 text-macedo-emerald" />
                    Gestão de Inventário
                </h3>
                <button onClick={onRefresh} className="p-2 hover:bg-gray-50 rounded-lg transition-colors text-macedo-slate">
                    <History className="w-5 h-5" />
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full">
                    <thead className="bg-macedo-gray">
                        <tr>
                            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Part # / SKU</th>
                            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Produto</th>
                            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Preço (BRL)</th>
                            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {products.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center text-gray-400 font-medium italic">
                                    Nenhum produto sincronizado no banco de dados.
                                </td>
                            </tr>
                        ) : (
                            products.map((prod) => (
                                <tr key={prod.item_id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap font-mono text-xs font-bold text-gray-500">
                                        {prod.source_part_num}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-bold text-macedo-blue">{prod.title}</div>
                                        <div className="text-[10px] text-gray-400">{prod.uom}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1 text-macedo-emerald font-black">
                                            R$ {prod.price.toFixed(2)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <button className="p-2 text-macedo-slate hover:text-macedo-blue transition-colors">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button className="p-2 text-gray-300 hover:text-red-500 transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const SyncLogs = ({ logs }) => {
    return (
        <div className="bg-macedo-blue text-white p-8 rounded-2xl shadow-premium">
            <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                <History className="w-6 h-6 text-macedo-orange" />
                Histórico de Sincronização
            </h3>
            <div className="space-y-4">
                {logs.length === 0 ? (
                    <p className="text-sm text-white/40 italic">Nenhum log disponível.</p>
                ) : (
                    logs.map((log, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                            <div>
                                <p className="text-sm font-bold">{log.file_name}</p>
                                <p className="text-[10px] text-white/50">{new Date(log.created_at).toLocaleString('pt-BR')}</p>
                            </div>
                            <div className="text-right">
                                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${log.status === 'Sucesso' ? 'bg-macedo-emerald/20 text-macedo-emerald' : 'bg-red-500/20 text-red-400'
                                    }`}>
                                    {log.status}
                                </span>
                                <p className="text-[10px] text-white/50 mt-1">{log.items_processed} itens</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

const Admin = () => {
    const [products, setProducts] = useState([]);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [prodRes, logRes] = await Promise.all([
                axios.get('http://localhost:5000/api/admin/products'),
                axios.get('http://localhost:5000/api/admin/logs')
            ]);
            setProducts(prodRes.data);
            setLogs(logRes.data);
        } catch (error) {
            console.error("Erro ao buscar dados admin:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <div className="min-h-screen bg-macedo-gray py-12">
            <div className="container mx-auto px-4">
                <div className="mb-12">
                    <h1 className="text-4xl font-black text-macedo-blue uppercase tracking-tight mb-2">Painel de Administração</h1>
                    <p className="text-macedo-slate font-medium">Gestão centralizada de dados para o PunchOut Macedo.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Upload & Logs */}
                    <div className="space-y-8">
                        <CSVUploader onUploadSuccess={fetchData} />
                        <SyncLogs logs={logs} />
                    </div>

                    {/* Right Column: Inventory */}
                    <div className="lg:col-span-2">
                        <ProductTable products={products} onRefresh={fetchData} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admin;
