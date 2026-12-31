/** Logotipo de uma cor só, pintado com a cor do texto em volta. */
export function Silhueta({
  arquivo,
  nome,
  className,
}: {
  arquivo: string;
  nome: string;
  className: string;
}) {
  return (
    <span
      role="img"
      aria-label={nome}
      style={{ "--silhueta": `url(${arquivo})` } as React.CSSProperties}
      className={`silhueta block bg-current ${className}`}
    />
  );
}
