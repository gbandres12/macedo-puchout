import React, { useEffect } from 'react';
import { BrowserRouter as Router, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { LojaProvider } from './Loja';
import Topo from './components/Topo';
import Rodape from './components/Rodape';
import Carrinho from './components/Carrinho';
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import PaginaProduto from './pages/PaginaProduto';
import { Legal, NaoEncontrada, Sobre } from './pages/Institucional';
import Admin from './pages/Admin';
import Error from './pages/Error';

const TITULOS = {
    '/loja': 'Produtos', '/sobre': 'A Macedo', '/trocas': 'Trocas e devoluções',
    '/privacidade': 'Política de privacidade', '/termos': 'Termos de uso',
};

const Moldura = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
        document.title = `${TITULOS[pathname] ? `${TITULOS[pathname]} | ` : ''}Macedo Parafusos e Ferramentas`;
    }, [pathname]);
    return (
        <LojaProvider>
            <div className="loja">
                <Topo />
                <Outlet />
                <Rodape />
                <Carrinho />
            </div>
        </LojaProvider>
    );
};

const App = () => (
    <Router>
        <Routes>
            <Route element={<Moldura />}>
                <Route path="/" element={<Inicio />} />
                <Route path="/loja" element={<Catalogo />} />
                <Route path="/produto/:id" element={<PaginaProduto />} />
                <Route path="/sobre" element={<Sobre />} />
                <Route path="*" element={<NaoEncontrada />} />
                {['trocas', 'privacidade', 'termos'].map((p) => <Route key={p} path={`/${p}`} element={<Legal pagina={p} />} />)}
            </Route>
            <Route path="/admin" element={<Admin />} />
            <Route path="/error" element={<Error />} />
        </Routes>
    </Router>
);
export default App;
