/** Data sem hora, como "2027-02-05", no formato "05/02/2027". */
export function formatarData(data: string): string {
  return data.split("-").reverse().join("/");
}
