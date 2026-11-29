import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import './Categorias.css';

const FORMULARIO_VAZIO = { nome: '', descricao: '' };

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [categoriaEditando, setCategoriaEditando] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VAZIO);
  const [erroFormulario, setErroFormulario] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);

  const carregarCategorias = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const resposta = await apiFetch('/categorias');
      setCategorias(Array.isArray(resposta) ? resposta : []);
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar as categorias.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarCategorias();
  }, [carregarCategorias]);

  function abrirNovaCategoria() {
    setCategoriaEditando(null);
    setFormulario(FORMULARIO_VAZIO);
    setErroFormulario('');
    setModalAberto(true);
  }

  function abrirEdicao(categoria) {
    setCategoriaEditando(categoria);
    setFormulario({
      nome: categoria.nome || '',
      descricao: categoria.descricao || '',
    });
    setErroFormulario('');
    setModalAberto(true);
  }

  function fecharModal() {
    if (salvando) return;
    setModalAberto(false);
    setCategoriaEditando(null);
    setErroFormulario('');
  }

  async function salvarCategoria(evento) {
    evento.preventDefault();
    setErroFormulario('');
    setSucesso('');

    const nome = formulario.nome.trim();
    if (!nome) {
      setErroFormulario('Informe o nome da categoria.');
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        nome,
        descricao: formulario.descricao.trim() || null,
      };
      if (categoriaEditando) {
        await apiFetch(`/categorias/${categoriaEditando.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSucesso('Categoria atualizada com sucesso.');
      } else {
        await apiFetch('/categorias', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSucesso('Categoria criada com sucesso.');
      }

      setModalAberto(false);
      setCategoriaEditando(null);
      await carregarCategorias();
    } catch (err) {
      setErroFormulario(err.message || 'Não foi possível salvar a categoria.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluirCategoria(categoria) {
    if (!window.confirm(`Deseja excluir a categoria "${categoria.nome}"?`)) {
      return;
    }

    setErro('');
    setSucesso('');
    setExcluindoId(categoria.id);
    try {
      await apiFetch(`/categorias/${categoria.id}`, { method: 'DELETE' });
      setSucesso('Categoria excluída com sucesso.');
      await carregarCategorias();
    } catch (err) {
      setErro(err.message || 'Não foi possível excluir a categoria.');
    } finally {
      setExcluindoId(null);
    }
  }

  return (
    <section className="pagina-categorias">
      <header className="categorias-cabecalho">
        <div>
          <h1>Categorias</h1>
          <p>Organize os produtos do seu estoque.</p>
        </div>
        <button type="button" className="categorias-botao-principal" onClick={abrirNovaCategoria}>
          + Nova categoria
        </button>
      </header>

      {sucesso && <p className="categorias-mensagem sucesso" role="status">{sucesso}</p>}

      {carregando && <p className="categorias-mensagem">Carregando categorias...</p>}

      {erro && (
        <div className="categorias-erro" role="alert">
          <p>{erro}</p>
          <button type="button" onClick={carregarCategorias}>Tentar novamente</button>
        </div>
      )}

      {!carregando && !erro && categorias.length === 0 && (
        <div className="categorias-vazio">
          <h2>Nenhuma categoria cadastrada</h2>
          <p>Crie uma categoria para organizar os produtos.</p>
          <button type="button" className="categorias-botao-principal" onClick={abrirNovaCategoria}>
            Criar categoria
          </button>
        </div>
      )}

      {!carregando && !erro && categorias.length > 0 && (
        <div className="categorias-lista">
          {categorias.map((categoria) => (
            <article className="categoria-card" key={categoria.id}>
              <div className="categoria-card-conteudo">
                <h2>{categoria.nome}</h2>
                <p>{categoria.descricao || 'Sem descrição'}</p>
              </div>
              <div className="categoria-card-acoes">
                <button type="button" onClick={() => abrirEdicao(categoria)}>
                  Editar
                </button>
                <button
                  type="button"
                  className="perigo"
                  disabled={excluindoId === categoria.id}
                  onClick={() => excluirCategoria(categoria)}
                >
                  {excluindoId === categoria.id ? 'Excluindo...' : 'Excluir'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalAberto && (
        <div className="categorias-sobreposicao" onClick={fecharModal}>
          <form
            className="categorias-modal"
            onSubmit={salvarCategoria}
            onClick={(evento) => evento.stopPropagation()}
          >
            <h2>{categoriaEditando ? 'Editar categoria' : 'Nova categoria'}</h2>

            <label htmlFor="categoria-nome">Nome</label>
            <input
              id="categoria-nome"
              type="text"
              maxLength={80}
              value={formulario.nome}
              onChange={(evento) => setFormulario({ ...formulario, nome: evento.target.value })}
              required
              autoFocus
            />

            <label htmlFor="categoria-descricao">Descrição (opcional)</label>
            <textarea
              id="categoria-descricao"
              maxLength={255}
              rows={3}
              value={formulario.descricao}
              onChange={(evento) => setFormulario({ ...formulario, descricao: evento.target.value })}
            />

            {erroFormulario && <p className="categorias-erro-form" role="alert">{erroFormulario}</p>}

            <div className="categorias-modal-acoes">
              <button type="button" onClick={fecharModal} disabled={salvando}>
                Cancelar
              </button>
              <button type="submit" disabled={salvando}>
                {salvando ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
