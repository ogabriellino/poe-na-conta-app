import { parecidos } from "@/lib/nomes";

/** Aparece enquanto se digita o nome, para evitar cadastro repetido. */
export function PossivelDuplicado<
  T extends { id: string; nome: string; igreja: string },
>({
  nome,
  pessoas,
  aoEscolher,
}: {
  nome: string;
  pessoas: T[];
  aoEscolher: (pessoa: T) => void;
}) {
  const achados = parecidos(nome, pessoas);

  return (
    <div role="status">
      {achados.length > 0 && (
        <div className="grid gap-1 rounded-[14px] bg-selo px-3.5 py-2.5 text-sobre-selo">
          <p className="font-bold">Já está cadastrado?</p>
          <ul>
            {achados.map((pessoa) => (
              <li key={pessoa.id}>
                <button
                  type="button"
                  onClick={() => aoEscolher(pessoa)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 text-left"
                >
                  <span className="min-w-0 wrap-anywhere">
                    {pessoa.nome} · {pessoa.igreja}
                  </span>
                  <span className="flex-none font-bold underline">É esta</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
