"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useAviso } from "@/components/ui/aviso";
import { Botao } from "@/components/ui/botao";
import { CampoTexto } from "@/components/ui/campo";
import { Vazio } from "@/components/ui/estados";
import { MensagemErro } from "@/components/ui/mensagem-erro";
import { Selo } from "@/components/ui/selo";
import { novoId } from "@/lib/id";
import { importarParticipantes } from "./actions";
import { lerPlanilha, type Cadastrado, type LinhaLida } from "./planilha";

const selos = {
  pronto: { tom: "bom", nome: "Pronto" },
  "sem-whatsapp": { tom: "destaque", nome: "Sem WhatsApp" },
  duplicado: { tom: "neutro", nome: "Duplicado" },
  erro: { tom: "ruim", nome: "Erro" },
} as const;
// O que precisa de atenção vem primeiro.
const ordem = ["erro", "duplicado", "sem-whatsapp", "pronto"] as const;

const contar = (n: number, um: string, varios: string) =>
  `${n} ${n === 1 ? um : varios}`;

export function ImportarParticipantes({
  eventoId,
  cadastrados,
  voltar,
}: {
  eventoId: string;
  cadastrados: Cadastrado[];
  voltar: string;
}) {
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState<string>();
  const [enviando, iniciar] = useTransition();
  const avisar = useAviso();
  const router = useRouter();

  // Os ids nascem com o texto: repetir o envio não cadastra ninguém duas vezes.
  const { lidas, prontas } = useMemo(() => {
    const lidas = lerPlanilha(texto, cadastrados);
    const prontas = lidas.flatMap(({ pronta }) =>
      pronta ? [{ ...pronta, id: novoId() }] : [],
    );
    return { lidas, prontas };
  }, [texto, cadastrados]);

  const quantos = (situacao: LinhaLida["situacao"]) =>
    lidas.filter((linha) => linha.situacao === situacao).length;
  const erros = quantos("erro");
  const duplicados = quantos("duplicado");
  const semWhatsapp = quantos("sem-whatsapp");

  const importar = () =>
    iniciar(async () => {
      const resultado = await importarParticipantes(eventoId, prontas);
      if (!resultado.feito) {
        setErro(resultado.erro);
        return;
      }
      avisar(
        contar(
          prontas.length,
          "participante importado",
          "participantes importados",
        ),
      );
      router.push(voltar);
    });

  return (
    <main className="grid gap-4 p-4">
      <CampoTexto
        rotulo="Cole as linhas copiadas"
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setErro(undefined);
        }}
        rows={6}
        wrap="off"
        autoComplete="off"
        spellCheck={false}
      />
      <details className="rounded-[18px] bg-superficie p-4">
        <summary className="cursor-pointer font-bold">
          Como montar a planilha
        </summary>
        <div className="grid gap-2 pt-3">
          <p>Seis colunas, nesta ordem:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Nome completo</li>
            <li>Igreja</li>
            <li>Id da família: vazio para quem não tem família no retiro</li>
            <li>WhatsApp, com DDD</li>
            <li>
              Responsável: “sim” em quem paga pela família, ou o nome dessa
              pessoa em cada linha
            </li>
            <li>
              Comanda: “individual” para quem paga a própria conta. Vazio, a
              pessoa entra na comanda do responsável da família, se houver
            </li>
          </ol>
        </div>
      </details>

      <h2 className="font-titulo text-[18px] font-bold">Conferência</h2>
      {lidas.length === 0 ? (
        <Vazio>Cole as linhas para conferir antes de salvar.</Vazio>
      ) : (
        <>
          <p role="status">
            {[
              contar(prontas.length, "pessoa pronta", "pessoas prontas"),
              semWhatsapp > 0 && `${semWhatsapp} sem WhatsApp`,
              duplicados > 0 &&
                contar(
                  duplicados,
                  "duplicado, que não será importado",
                  "duplicados, que não serão importados",
                ),
              erros > 0 && contar(erros, "erro", "erros"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <ul className="divide-y divide-borda overflow-hidden rounded-[18px] bg-superficie">
            {ordem.flatMap((situacao) =>
              lidas
                .filter((linha) => linha.situacao === situacao)
                .map((linha) => (
                  <li
                    key={linha.numero}
                    className="flex items-center justify-between gap-3 p-3.5"
                  >
                    <span className="grid min-w-0 gap-0.5">
                      <span className="font-bold wrap-anywhere">
                        {linha.nome}
                      </span>
                      <span className="text-[14.5px] wrap-anywhere text-texto-suave">
                        Linha {linha.numero} · {linha.detalhe}
                      </span>
                    </span>
                    <Selo tom={selos[situacao].tom}>
                      {selos[situacao].nome}
                    </Selo>
                  </li>
                )),
            )}
          </ul>
        </>
      )}

      {erros > 0 && (
        <MensagemErro>
          Corrija {erros === 1 ? "a linha" : "as linhas"} com erro e cole de
          novo. Nada foi salvo.
        </MensagemErro>
      )}
      {prontas.length > 500 && (
        <MensagemErro>Importe no máximo 500 pessoas por vez.</MensagemErro>
      )}
      {erro && <MensagemErro>{erro}</MensagemErro>}
      <Botao
        type="button"
        ocupado={enviando}
        disabled={erros > 0 || prontas.length === 0 || prontas.length > 500}
        onClick={importar}
      >
        {`Importar ${contar(prontas.length, "participante", "participantes")}`}
      </Botao>
    </main>
  );
}
