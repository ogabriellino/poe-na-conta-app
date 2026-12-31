"use client";

import { ChevronRight } from "lucide-react";
import { useActionState, useState } from "react";
import { useAviso } from "@/components/ui/aviso";
import { Botao } from "@/components/ui/botao";
import { Campo } from "@/components/ui/campo";
import { Gaveta } from "@/components/ui/dialogo";
import { MensagemErro } from "@/components/ui/mensagem-erro";
import {
  criarVendedor,
  mudarAcesso,
  redefinirSenha,
  type EstadoUsuario,
} from "./actions";
import type { Usuario } from "./queries";

/** Quando a ação dá certo, avisa e fecha a gaveta. */
function useAcao(
  acao: typeof criarVendedor,
  aviso: string,
  aoConcluir: () => void,
) {
  const avisar = useAviso();
  return useActionState<EstadoUsuario, FormData>(async (anterior, dados) => {
    const estado = await acao(anterior, dados);
    if (estado.feito) {
      avisar(aviso);
      aoConcluir();
    }
    return estado;
  }, {});
}

export function ListaUsuarios({ usuarios }: { usuarios: Usuario[] }) {
  const [criando, setCriando] = useState(false);
  const [escolhido, setEscolhido] = useState<Usuario | null>(null);

  return (
    <main className="grid gap-4 p-4">
      <Botao type="button" onClick={() => setCriando(true)}>
        Novo vendedor
      </Botao>
      <ul className="divide-y divide-borda overflow-hidden rounded-[18px] bg-superficie">
        {usuarios.map((usuario) => (
          <li key={usuario.id}>
            {usuario.papel === "admin" ? (
              <div className="p-4">
                <Identificacao usuario={usuario} />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEscolhido(usuario)}
                className="flex w-full items-center justify-between gap-3 p-4 text-left"
              >
                <Identificacao usuario={usuario} />
                <ChevronRight
                  aria-hidden
                  className="flex-none text-texto-suave"
                />
              </button>
            )}
          </li>
        ))}
      </ul>

      <Gaveta
        aberto={criando}
        aoMudar={setCriando}
        titulo="Novo vendedor"
        descricao="Anote a senha e passe para a pessoa: ela não aparece de novo."
      >
        <FormularioNovo aoConcluir={() => setCriando(false)} />
      </Gaveta>
      <Gaveta
        aberto={escolhido !== null}
        aoMudar={() => setEscolhido(null)}
        titulo={escolhido?.nome ?? ""}
        descricao={`Usuário: ${escolhido?.usuario ?? ""}`}
      >
        {escolhido && (
          <Detalhes usuario={escolhido} aoConcluir={() => setEscolhido(null)} />
        )}
      </Gaveta>
    </main>
  );
}

function Identificacao({ usuario }: { usuario: Usuario }) {
  return (
    <span className="grid min-w-0 gap-0.5">
      <span className="font-bold wrap-anywhere">{usuario.nome}</span>
      <span className="text-[14.5px] text-texto-suave">
        {usuario.usuario} · {usuario.papel === "admin" ? "Admin" : "Vendedor"}
        {!usuario.ativo && " · Desativado"}
      </span>
    </span>
  );
}

/** A senha fica visível porque o admin precisa passá-la ao vendedor. */
function CampoSenha({ rotulo, erro }: { rotulo: string; erro?: string }) {
  return (
    <Campo
      rotulo={rotulo}
      name="senha"
      ajuda="Pelo menos 8 caracteres."
      erro={erro}
      autoComplete="off"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      required
    />
  );
}

function FormularioNovo({ aoConcluir }: { aoConcluir: () => void }) {
  const [estado, acao, enviando] = useAcao(
    criarVendedor,
    "Vendedor criado",
    aoConcluir,
  );

  return (
    <form action={acao} className="grid gap-4">
      <Campo
        rotulo="Nome"
        name="nome"
        defaultValue={estado.digitado?.nome}
        erro={estado.campos?.nome?.[0]}
        autoComplete="off"
        required
      />
      <Campo
        rotulo="Usuário"
        name="usuario"
        ajuda="Para entrar no app. Sem espaços nem acentos."
        defaultValue={estado.digitado?.usuario}
        erro={estado.campos?.usuario?.[0]}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        required
      />
      <CampoSenha rotulo="Senha" erro={estado.campos?.senha?.[0]} />
      {estado.erro && <MensagemErro>{estado.erro}</MensagemErro>}
      <Botao ocupado={enviando}>
        {enviando ? "Criando..." : "Criar vendedor"}
      </Botao>
    </form>
  );
}

function Detalhes({
  usuario,
  aoConcluir,
}: {
  usuario: Usuario;
  aoConcluir: () => void;
}) {
  const [senha, acaoSenha, salvandoSenha] = useAcao(
    redefinirSenha,
    "Senha redefinida",
    aoConcluir,
  );
  const [acesso, acaoAcesso, mudandoAcesso] = useAcao(
    mudarAcesso,
    usuario.ativo ? "Vendedor desativado" : "Vendedor reativado",
    aoConcluir,
  );

  return (
    <>
      <form action={acaoSenha} className="grid gap-4">
        <input type="hidden" name="id" value={usuario.id} />
        <CampoSenha rotulo="Nova senha" erro={senha.campos?.senha?.[0]} />
        {senha.erro && <MensagemErro>{senha.erro}</MensagemErro>}
        <Botao ocupado={salvandoSenha} disabled={mudandoAcesso}>
          {salvandoSenha ? "Salvando..." : "Redefinir senha"}
        </Botao>
      </form>
      <form
        action={acaoAcesso}
        className="grid gap-3 border-t border-borda pt-4"
      >
        <input type="hidden" name="id" value={usuario.id} />
        <input type="hidden" name="ativo" value={String(!usuario.ativo)} />
        <p className="text-[14.5px] text-texto-suave">
          {usuario.ativo
            ? "Ao desativar, a pessoa perde o acesso na hora. O que ela registrou continua no app, e você pode reativá-la depois."
            : "Ao reativar, a pessoa volta a entrar com o mesmo usuário e senha."}
        </p>
        {acesso.erro && <MensagemErro>{acesso.erro}</MensagemErro>}
        <Botao
          variante={usuario.ativo ? "perigo" : "secundario"}
          ocupado={mudandoAcesso}
          disabled={salvandoSenha}
        >
          {usuario.ativo ? "Desativar" : "Reativar"}
        </Botao>
      </form>
    </>
  );
}
