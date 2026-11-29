
import { useState, useRef, useLayoutEffect } from 'react';
import {
    NavLink,
    useNavigate,
    useLocation
} from "react-router-dom";

import useAuth from '../hooks/useAuth';
import './Sidebar.css';

export default function Sidebar() {

    const navigate = useNavigate();
    const location = useLocation();

    const [retraida, setRetraida] = useState(false);

    const { usuario, logout } = useAuth();

    // Referência do menu
    const navRef = useRef(null);

    // Posição e tamanho do fundo selecionado
    const [indicador, setIndicador] = useState({
        top: 0,
        left: 0,
        width: 0,
        height: 0,
        opacity: 0
    });

    // Atualiza a posição do indicador quando muda de página
    useLayoutEffect(() => {

        const nav = navRef.current;

        if (!nav || retraida) {
            setIndicador(prev => ({
                ...prev,
                opacity: 0
            }));
            return;
        }

        const atualizarIndicador = () => {

            const linkAtivo = nav.querySelector(
                '.sidebar-link.active'
            );

            if (!linkAtivo) return;

            setIndicador({
                top: linkAtivo.offsetTop,
                left: linkAtivo.offsetLeft,
                width: linkAtivo.offsetWidth,
                height: linkAtivo.offsetHeight,
                opacity: 1
            });
        };

        // Posicionamento inicial
        atualizarIndicador();

        // Atualiza caso o tamanho da sidebar mude
        const observer = typeof ResizeObserver !== 'undefined'
            ? new ResizeObserver(atualizarIndicador)
            : null;

        observer?.observe(nav);

        window.addEventListener('resize', atualizarIndicador);

        return () => {
            observer?.disconnect();

            window.removeEventListener(
                'resize',
                atualizarIndicador
            );
        };

    }, [location.pathname, retraida]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (

        <aside className={
            retraida
                ? 'sidebar sidebar-retraida'
                : 'sidebar'
        }>

            {/* Cabeçalho */}

            <div className="sidebar-header">

                <h2>Stocker</h2>

                <button
                    type="button"
                    onClick={() => setRetraida(!retraida)}
                    className="retract-button"
                    aria-label={
                        retraida
                            ? 'Expandir menu'
                            : 'Recolher menu'
                    }
                    aria-expanded={!retraida}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

            </div>

            {/* Navegação */}

            <nav className="sidebar-nav" ref={navRef}>

                <NavLink to="/" className="sidebar-link">
                    Página Inicial (Dashboard)
                </NavLink>

                <NavLink to="/produtos" className="sidebar-link">
                    Produtos
                </NavLink>

                <NavLink to="/movimentacoes" className="sidebar-link">
                    Movimentações
                </NavLink>

                <NavLink to="/categorias" className="sidebar-link">
                    Categorias
                </NavLink>

                {/* Fundo que desliza entre os botões */}

                <span
                    className="sidebar-indicator"
                    aria-hidden="true"
                    style={{
                        top: 0,
                        left: 0,
                        width: `${indicador.width}px`,
                        height: `${indicador.height}px`,
                        opacity: indicador.opacity,
                        transform: `translate3d(
                            ${indicador.left}px,
                            ${indicador.top}px,
                            0
                        )`
                    }}
                />

            </nav>

            {/* Rodapé */}

            <div className="sidebar-footer">

                {usuario && (
                    <p className="sidebar-usuario">
                        {usuario.nome}
                    </p>
                )}

                <button
                    onClick={handleLogout}
                    className="logout-button"
                >
                    Sair
                </button>

            </div>

        </aside>
    );
}
