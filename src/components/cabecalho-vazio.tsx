/** Espaço do cabeçalho enquanto a tela carrega ou quando ela falha. */
export function CabecalhoVazio() {
  return (
    <div
      aria-hidden
      className="bg-marca pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5"
    >
      <div className="h-11" />
    </div>
  );
}
