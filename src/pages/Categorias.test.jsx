import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Categorias from './Categorias';
import { apiFetch } from '../services/api';

vi.mock('../services/api', () => ({
  apiFetch: vi.fn(),
}));

describe('Categorias', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    apiFetch.mockResolvedValue([]);
  });

  async function abrirFormulario(user) {
    render(<Categorias />);
    await screen.findByText('Nenhuma categoria cadastrada');
    await user.click(screen.getByRole('button', { name: '+ Nova categoria' }));
  }

  it('valida o nome da categoria antes de enviar', async () => {
    const user = userEvent.setup();
    await abrirFormulario(user);

    await user.type(screen.getByLabelText('Nome'), '   ');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Informe o nome da categoria.'
    );
    expect(apiFetch).toHaveBeenCalledTimes(1);
  });

  it('cria uma categoria e mostra o resultado atualizado', async () => {
    const user = userEvent.setup();
    apiFetch
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce({ id: 1, nome: 'Bebidas', descricao: null })
      .mockResolvedValueOnce([{ id: 1, nome: 'Bebidas', descricao: null }]);

    await abrirFormulario(user);
    await user.type(screen.getByLabelText('Nome'), 'Bebidas');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Categoria criada com sucesso.'
    );
    expect(await screen.findByRole('heading', { name: 'Bebidas' })).toBeInTheDocument();
    expect(apiFetch).toHaveBeenCalledWith('/categorias', {
      method: 'POST',
      body: JSON.stringify({ nome: 'Bebidas', descricao: null }),
    });
  });

  it('mostra o erro retornado pela API quando o cadastro falha', async () => {
    const user = userEvent.setup();
    apiFetch
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(new Error('Já existe uma categoria com esse nome.'));

    await abrirFormulario(user);
    await user.type(screen.getByLabelText('Nome'), 'Bebidas');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Já existe uma categoria com esse nome.'
    );
  });
});
