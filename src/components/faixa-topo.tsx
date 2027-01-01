/**
 * O Safari do iOS 26 ignora o `themeColor` e copia a cor do que está fixo no
 * alto da tela. Esta faixa se confunde com o que está atrás dela.
 */
export function FaixaTopo({ cor }: { cor: "bg-marca" | "bg-entrada" }) {
  return (
    <div
      aria-hidden
      className={`fixed inset-x-0 top-0 z-10 h-1.5 sm:hidden ${cor}`}
    />
  );
}
