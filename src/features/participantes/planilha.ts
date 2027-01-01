import { simplificar } from "@/lib/nomes";
import { normalizarTelefone } from "@/lib/telefone";

export type Comanda = "individual" | "familia" | "responsavel";

/** Uma pessoa pronta para gravar. Sem família, o banco gera um código. */
export type LinhaPronta = {
  nome: string;
  igreja: string;
  familia: string | null;
  whatsapp: string | null;
  comanda: Comanda;
};

export type LinhaLida = {
  /** Número da linha no texto colado, a partir de 1. */
  numero: number;
  nome: string;
  situacao: "pronto" | "sem-whatsapp" | "duplicado" | "erro";
  detalhe: string;
  pronta?: LinhaPronta;
};

/** Quem já está no evento. */
export type Cadastrado = {
  nome: string;
  familia: string;
  responsavel: boolean;
};

const sim = ["sim", "s", "x"];
const nao = ["", "nao", "n", "-"];

/**
 * Lê as linhas coladas de uma planilha, nesta ordem: nome, igreja, id da
 * família, WhatsApp, responsável e comanda.
 *
 * - Responsável: "sim" em quem paga pela família, ou o nome de quem paga.
 * - Comanda: "família" ou "individual". Vazia, entra na da família se ela
 *   tiver responsável; senão, fica individual.
 */
export function lerPlanilha(
  texto: string,
  cadastrados: Cadastrado[],
): LinhaLida[] {
  const separador = texto.includes("\t") ? "\t" : ";";
  const linhas = texto
    .split(/\r?\n/)
    .map((linha, i) => {
      const celulas = linha
        .split(separador)
        .map((celula) => celula.trim().replace(/\s+/g, " "));
      const [nome = "", igreja = "", familia = ""] = celulas;
      const [, , , zap = "", responsavel = "", comanda = ""] = celulas;
      return {
        numero: i + 1,
        nome,
        igreja,
        familia: familia.toUpperCase(),
        zap,
        responsavel: simplificar(responsavel),
        comanda: simplificar(comanda),
        chave: simplificar(nome),
        vazia: celulas.every((celula) => celula === ""),
      };
    })
    .filter((linha) => !linha.vazia);
  // O cabeçalho da planilha, se veio junto.
  if (
    /^nome\b/.test(linhas[0]?.chave ?? "") &&
    /^igreja/i.test(linhas[0].igreja)
  ) {
    linhas.shift();
  }

  const existentes = new Set(cadastrados.map((c) => simplificar(c.nome)));
  const vistos = new Set<string>();
  const repetidas = new Map<number, string>();
  for (const { numero, chave } of linhas) {
    if (chave === "") continue;
    if (existentes.has(chave)) repetidas.set(numero, "Já está cadastrado");
    else if (vistos.has(chave)) repetidas.set(numero, "Repetido na planilha");
    vistos.add(chave);
  }
  const novas = linhas.filter(({ numero }) => !repetidas.has(numero));

  const jaResponde = new Map(
    cadastrados.filter((c) => c.responsavel).map((c) => [c.familia, c.nome]),
  );
  // Quem paga por cada família, segundo a planilha: marcado com "sim" ou
  // citado pelo nome por alguém da mesma família.
  const pagantes = new Map<string, Set<string>>();
  for (const { familia, responsavel, chave } of novas) {
    if (!familia || nao.includes(responsavel)) continue;
    const pagante = sim.includes(responsavel) ? chave : responsavel;
    const naFamilia = novas.some(
      (l) => l.familia === familia && l.chave === pagante,
    );
    if (!naFamilia) continue;
    pagantes.set(familia, (pagantes.get(familia) ?? new Set()).add(pagante));
  }

  return linhas.map((linha) => {
    const { numero, nome, igreja, familia, responsavel, chave } = linha;
    const base = { numero, nome: nome || "(sem nome)" };
    const erro = (detalhe: string): LinhaLida => ({
      ...base,
      situacao: "erro",
      detalhe,
    });

    const falta = [!nome && "nome", !igreja && "igreja"].filter(Boolean);
    if (falta.length > 0) return erro(`Falta ${falta.join(" e ")}`);
    const repetida = repetidas.get(numero);
    if (repetida) return { ...base, situacao: "duplicado", detalhe: repetida };
    if (nome.length > 100 || igreja.length > 100) {
      return erro("Nome ou igreja longo demais");
    }
    if (familia.length > 30) return erro("Id da família longo demais");

    const whatsapp = normalizarTelefone(linha.zap);
    if (whatsapp === undefined) return erro("WhatsApp: use DDD e número");

    const atual = jaResponde.get(familia);
    const daPlanilha = pagantes.get(familia);
    if (!nao.includes(responsavel)) {
      if (!familia) return erro("Tem responsável, mas falta o id da família");
      const citado = sim.includes(responsavel) ? chave : responsavel;
      const jaE = atual !== undefined && simplificar(atual) === citado;
      if (!jaE && atual) return erro(`A família já tem responsável: ${atual}`);
      if (!jaE && !daPlanilha?.has(citado)) {
        return erro(`O responsável não está entre os novos da ${familia}`);
      }
    }
    const responde = daPlanilha?.has(chave) ?? false;
    if (responde && atual) {
      return erro(`A família já tem responsável: ${atual}`);
    }
    if (responde && daPlanilha!.size > 1) {
      return erro(`A família ${familia} tem mais de um responsável`);
    }

    const individual = linha.comanda.startsWith("ind");
    const daFamilia = linha.comanda.startsWith("fam");
    if (linha.comanda && !individual && !daFamilia) {
      return erro("Comanda: use família ou individual");
    }
    if (responde && individual) {
      return erro("O responsável paga a comanda da família, não a individual");
    }
    const temPagante = familia !== "" && (atual || daPlanilha);
    if (daFamilia && !temPagante) {
      return erro(
        familia
          ? `A família ${familia} não tem responsável`
          : "Comanda da família, mas falta o id da família",
      );
    }
    const comanda = responde
      ? "responsavel"
      : temPagante && !individual
        ? "familia"
        : "individual";

    const rotulo = {
      responsavel: "Responsável",
      familia: "Comanda da família",
      individual: "Comanda individual",
    }[comanda];
    return {
      ...base,
      situacao: whatsapp ? "pronto" : "sem-whatsapp",
      detalhe: `${igreja} · ${familia || "Sem família"} · ${rotulo}`,
      pronta: { nome, igreja, familia: familia || null, whatsapp, comanda },
    };
  });
}
