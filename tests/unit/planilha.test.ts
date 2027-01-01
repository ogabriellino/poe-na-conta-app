import { describe, expect, it } from "vitest";
import {
  lerPlanilha,
  type Cadastrado,
} from "@/features/participantes/planilha";

const ler = (linhas: string[][], cadastrados: Cadastrado[] = []) =>
  lerPlanilha(linhas.map((l) => l.join("\t")).join("\n"), cadastrados);
const comandas = (linhas: string[][], cadastrados?: Cadastrado[]) =>
  ler(linhas, cadastrados).map((l) => l.pronta?.comanda ?? l.detalhe);

const zap = "11 90000-0001";

describe("lerPlanilha", () => {
  it("ignora o cabeçalho e as linhas vazias e numera como no texto", () => {
    const lidas = lerPlanilha(
      `Nome\tIgreja\tFamília\tWhatsApp\r\n\r\nAna  Lima\tCentral\tf1\t${zap}\r\n`,
      [],
    );
    expect(lidas).toEqual([
      {
        numero: 3,
        nome: "Ana Lima",
        situacao: "pronto",
        detalhe: "Central · F1 · Comanda individual",
        pronta: {
          nome: "Ana Lima",
          igreja: "Central",
          familia: "F1",
          whatsapp: "5511900000001",
          comanda: "individual",
        },
      },
    ]);
  });

  it("aceita ponto e vírgula", () => {
    expect(lerPlanilha(`Ana;Central;;${zap}`, [])[0].pronta).toMatchObject({
      igreja: "Central",
      familia: null,
    });
  });

  it("põe a família na comanda do responsável, menos quem é individual", () => {
    expect(
      comandas([
        ["Filho", "Central", "F1", ""],
        ["Mãe", "Central", "F1", zap, "Sim"],
        ["Tio", "Central", "f1", zap, "", "Individual"],
        ["Filha", "Central", "F1", "", "não", "Família"],
        ["Outro", "Central", "F2", zap],
      ]),
    ).toEqual([
      "familia",
      "responsavel",
      "individual",
      "familia",
      "individual",
    ]);
  });

  it("aceita o nome do responsável em cada linha", () => {
    expect(
      comandas([
        ["Filho", "Central", "F1", "", "maria josé"],
        ["Maria José", "Central", "F1", zap, "Maria José"],
      ]),
    ).toEqual(["familia", "responsavel"]);
  });

  it("usa o responsável que já está cadastrado", () => {
    const mae = { nome: "Mãe", familia: "F1", responsavel: true };
    expect(
      comandas(
        [
          ["Filho", "Central", "F1", ""],
          ["Filha", "Central", "F1", "", "Mãe"],
          ["Pai", "Central", "F1", zap, "sim"],
          ["Mãe", "Central", "F1", zap, "sim"],
        ],
        [mae],
      ),
    ).toEqual([
      "familia",
      "familia",
      "A família já tem responsável: Mãe",
      "Já está cadastrado",
    ]);
  });

  it("marca duplicados sem diferenciar acentos", () => {
    const lidas = ler(
      [
        ["José", "Central", "", zap],
        ["JOSE", "Central", "", zap],
        ["Debora", "Central", "", zap],
      ],
      [{ nome: "Débora", familia: "F9", responsavel: false }],
    );
    expect(lidas.map((l) => l.situacao)).toEqual([
      "pronto",
      "duplicado",
      "duplicado",
    ]);
  });

  it("avisa quem está sem WhatsApp", () => {
    expect(ler([["Ana", "Central", "F1"]])[0].situacao).toBe("sem-whatsapp");
  });

  it.each([
    [["", "Central"], "Falta nome"],
    [["Ana", ""], "Falta igreja"],
    [["Ana", "Central", "F1", "9000"], "WhatsApp"],
    [["Ana", "Central", "", zap, "sim"], "falta o id da família"],
    [["Ana", "Central", "F1", zap, "Pedro"], "não está entre os novos"],
    [["Ana", "Central", "F1", zap, "sim", "individual"], "não a individual"],
    [["Ana", "Central", "F1", zap, "", "família"], "não tem responsável"],
    [["Ana", "Central", "", zap, "", "família"], "falta o id da família"],
    [["Ana", "Central", "F1", zap, "", "minha"], "use família ou individual"],
  ])("recusa %j", (linha, detalhe) => {
    const [lida] = ler([linha]);
    expect(lida.situacao).toBe("erro");
    expect(lida.detalhe).toContain(detalhe);
    expect(lida.pronta).toBeUndefined();
  });

  it("recusa dois responsáveis na mesma família", () => {
    const lidas = ler([
      ["Ana", "Central", "F1", zap, "sim"],
      ["Bia", "Central", "F1", zap, "sim"],
    ]);
    expect(lidas.map((l) => l.situacao)).toEqual(["erro", "erro"]);
  });
});
