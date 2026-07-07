export function formatPrice(price: number): string {
  const rupiah = Math.round(price * 1000);
  return 'Rp' + rupiah.toLocaleString('id-ID');
}
