/**
 * Order email HTML builders.
 * Pure functions (no imports) so they can be reused and tested outside Next.
 */

export interface OrderEmailItem {
  code: string; // šifra artikla (product id in the database)
  name: string;
  color: string;
  price: number;
  quantity: number;
}

export interface OrderEmailDelivery {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  apartment?: string;
  postalCode: string;
  city: string;
  country: string;
  phone: string;
}

const th = (align: string, label: string) =>
  `<th style="padding:8px;text-align:${align};border-bottom:2px solid #ccc;">${label}</th>`;

const td = (align: string, value: string | number) =>
  `<td style="padding:8px;border-bottom:1px solid #eee;text-align:${align};">${value}</td>`;

export function buildItemsTable(items: OrderEmailItem[], total: number) {
  const rows = items
    .map(
      (item) =>
        `<tr>
          ${td("left", item.code || "-")}
          ${td("left", item.name)}
          ${td("left", item.color || "-")}
          ${td("center", item.quantity)}
          ${td("right", `${(item.price * item.quantity).toFixed(2)} RSD`)}
        </tr>`
    )
    .join("");

  return `
    <table style="width:100%;border-collapse:collapse;">
      <thead>
        <tr>
          ${th("left", "Šifra")}
          ${th("left", "Proizvod")}
          ${th("left", "Boja")}
          ${th("center", "Kol.")}
          ${th("right", "Cena")}
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <p style="margin-top:16px;font-size:18px;"><strong>Ukupno: ${total.toFixed(2)} RSD</strong></p>
    <p><strong>Način plaćanja:</strong> Pouzećem</p>
  `;
}

export function buildCompanyOrderHtml(
  delivery: OrderEmailDelivery,
  items: OrderEmailItem[],
  total: number
) {
  return `
    <h2>Nova porudžbina</h2>
    <h3>Podaci o dostavi</h3>
    <p><strong>Ime:</strong> ${delivery.firstName} ${delivery.lastName}</p>
    <p><strong>Email:</strong> ${delivery.email}</p>
    <p><strong>Telefon:</strong> ${delivery.phone}</p>
    <p><strong>Adresa:</strong> ${delivery.address}${delivery.apartment ? ", " + delivery.apartment : ""}</p>
    <p><strong>Grad:</strong> ${delivery.postalCode} ${delivery.city}</p>
    <p><strong>Zemlja:</strong> ${delivery.country}</p>
    <h3>Poručeni proizvodi</h3>
    ${buildItemsTable(items, total)}
  `;
}

export function buildCustomerOrderHtml(
  delivery: OrderEmailDelivery,
  items: OrderEmailItem[],
  total: number
) {
  return `
    <h2>Hvala na porudžbini, ${delivery.firstName}!</h2>
    <p>Vaša porudžbina je uspešno primljena. Kontaktiraćemo vas uskoro radi potvrde dostave.</p>
    <h3>Detalji porudžbine</h3>
    ${buildItemsTable(items, total)}
    <br/>
    <p>Srdačan pozdrav,<br/>Dose Tim</p>
  `;
}
