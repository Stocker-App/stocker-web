import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import './Movimentacoes.css';

const IMAGEM_PADRAO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='135' viewBox='0 0 210 135'%3E%3Crect width='210' height='135' fill='%23ebd6c3'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23533b34' font-family='sans-serif' font-size='14'%3ESem imagem%3C/text%3E%3C/svg%3E";

export default function Movimentacoes() {
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [filtro, setFiltro] = useState('TODOS');
  const [busca, setBusca] = useState('');
  const [filtroAberto, setFiltroAberto] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const paginaMovs = await apiFetch('/movimentacoes?size=50&sort=data,desc');
      setMovimentacoes(paginaMovs.content || []);
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar as movimentações.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  async function estornarMovimentacao(id) {
    if (!window.confirm('Deseja estornar esta movimentação e reverter o saldo?')) return;
    setErro('');
    setSucesso('');
    try {
      await apiFetch(`/movimentacoes/${id}/estornar`, { method: 'POST' });
      setSucesso('Movimentação estornada com sucesso!');
      await carregarDados();
    } catch (err) {
      setErro(err.message || 'Não foi possível estornar.');
    }
  }

  async function limparHistorico() {
    if (movimentacoes.length === 0) return;
    if (!window.confirm('Deseja apagar todo o histórico de movimentações?')) {
      return;
    }
    setErro('');
    setSucesso('');
    try {
      await apiFetch('/movimentacoes', { method: 'DELETE' });
      setMovimentacoes([]);
      setSucesso('Histórico de movimentações apagado com sucesso!');
    } catch (err) {
      setErro(err.message || 'Não foi possível apagar o histórico.');
    }
  }

  function selecionarFiltro(novoFiltro) {
    setFiltro(novoFiltro);
    setFiltroAberto(false);
  }

  const termoBusca = busca.trim().toLowerCase();

  const listaFiltrada = movimentacoes.filter((item) => {
    const bateTipo = filtro === 'TODOS' || item.tipo === filtro;
    const textoMovimento =
      item.tipo === 'ENTRADA'
        ? `Entrou ${item.quantidade} ${item.quantidade === 1 ? 'unidade' : 'unidades'}`
        : `Saiu ${item.quantidade} ${item.quantidade === 1 ? 'unidade' : 'unidades'}`;

    const bateTexto =
      !termoBusca ||
      item.produtoNome.toLowerCase().includes(termoBusca) ||
      textoMovimento.toLowerCase().includes(termoBusca) ||
      String(item.quantidade).includes(termoBusca) ||
      (item.observacao && item.observacao.toLowerCase().includes(termoBusca));

    return bateTipo && bateTexto;
  });

  return (
    <div className="layout-container">
      {filtroAberto && (
        <div
          className="filtro-backdrop"
          onClick={() => setFiltroAberto(false)}
          aria-hidden="true"
        />
      )}

      <main className="movimentacoes-conteudo">
        <header className="movimentacoes-topo">
          <div className="filtro-wrapper">
            <button
              type="button"
              className={`btn-filtro-redondo ${filtroAberto ? 'aberto' : ''}`}
              onClick={() => setFiltroAberto((prev) => !prev)}
            >
              Filtro
            </button>

            <div className={`filtros-dropdown ${filtroAberto ? 'visivel' : ''}`}>
              <button
                type="button"
                className={`btn-filtro ${filtro === 'TODOS' ? 'ativo' : ''}`}
                onClick={() => selecionarFiltro('TODOS')}
              >
                Tudo
              </button>
              <button
                type="button"
                className={`btn-filtro ${filtro === 'ENTRADA' ? 'ativo' : ''}`}
                onClick={() => selecionarFiltro('ENTRADA')}
              >
                Entradas
              </button>
              <button
                type="button"
                className={`btn-filtro ${filtro === 'SAIDA' ? 'ativo' : ''}`}
                onClick={() => selecionarFiltro('SAIDA')}
              >
                Saídas
              </button>
            </div>
          </div>

          <input
            type="search"
            className="input-pesquisa"
            placeholder="Busque por uma movimentação ou produto..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            aria-label="Buscar movimentação"
          />
          <button
            type="button"
            className="btn-limpar-historico"
            onClick={limparHistorico}
            title="Apagar histórico de movimentações"
            aria-label="Apagar histórico de movimentações"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
            </svg>
          </button>
        </header>

        {sucesso && <p className="mensagem-status">{sucesso}</p>}

        {carregando && <p className="mensagem-status">Carregando histórico...</p>}

        {erro && (
          <div className="mensagem-erro">
            <p>{erro}</p>
            <button type="button" onClick={carregarDados}>Tentar novamente</button>
          </div>
        )}

        {!carregando && !erro && listaFiltrada.length === 0 && (
          <p className="mensagem-status">Nenhuma movimentação encontrada.</p>
        )}

        <section className="lista-movimentacoes">
          {listaFiltrada.map((mov) => {
            const corCard = mov.tipo === 'ENTRADA' ? 'card-verde' : 'card-rosa';
            const textoAcao =
              mov.tipo === 'ENTRADA'
                ? `Entrou ${mov.quantidade} ${mov.quantidade === 1 ? 'unidade' : 'unidades'}`
                : `Saiu ${mov.quantidade} ${mov.quantidade === 1 ? 'unidade' : 'unidades'}`;

            return (
              <article
                key={mov.id}
                className={`card-movimentacao ${corCard}`}
                style={{ opacity: mov.estornada ? 0.6 : 1 }}
              >
                <div className="card-imagem-box">
                  <img
                    src={mov.imagemUrl || IMAGEM_PADRAO}
                    alt={mov.produtoNome}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = IMAGEM_PADRAO;
                    }}
                  />
                </div>

                <div className="card-info">
                  <h2>
                    {mov.produtoNome} {mov.estornada ? '(Estornada)' : ''}
                  </h2>
                  <p className="texto-quantidade">{textoAcao}</p>
                  <span className="texto-obs">
                    Saldo: {mov.estoqueAnterior} → {mov.estoquePosterior}
                  </span>
                  {mov.observacao && <span className="texto-obs">{mov.observacao}</span>}
                  <small className="texto-data">
                    {new Date(mov.data).toLocaleString('pt-BR')}
                  </small>
                  {!mov.estornada && (
                    <button
                      type="button"
                      className="btn-filtro"
                      style={{ marginTop: '10px' }}
                      onClick={() => estornarMovimentacao(mov.id)}
                    >
                      Estornar
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}