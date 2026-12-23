"use server";

import { createMailTransporter } from "./mailer";
import { createClient } from "@/utils/supabase/server";
import { DeliveryFormData } from "@/app/components/sections/DeliveryForm";
import {
  buildCompanyOrderHtml,
  buildCustomerOrderHtml,
  OrderEmailItem,
} from "@/app/lib/orderEmailHtml";

interface OrderItem {
  id: string; // cart item id, e.g. "product-4"
  name: string;
  price: number;
  quantity: number;
}

interface SendOrderEmailParams {
  delivery: DeliveryFormData;
  items: OrderItem[];
  total: number;
}

// Cart ids look like "product-4"; the database id is the number.
const toProductCode = (cartId: string) => cartId.replace(/^product-/, "");

/**
 * Colors are read from the database (not from the cart) so the email is
 * correct even for carts saved in the browser before color was tracked.
 */
async function getProductColors(codes: string[]): Promise<Map<string, string>> {
  const colors = new Map<string, string>();
  const ids = codes.map(Number).filter((id) => Number.isInteger(id));
  if (ids.length === 0) return colors;

  try {
    const client = await createClient();
    const { data, error } = await client
      .from("products")
      .select("id, color")
      .in("id", ids);

    if (error) throw error;
    for (const row of data ?? []) {
      colors.set(String(row.id), (row.color ?? "").trim());
    }
  } catch (error) {
    // Do not block the order if the lookup fails - the email goes out without color.
    console.error("❌ Order email color lookup error:", error);
  }

  return colors;
}

export async function sendOrderEmail({ delivery, items, total }: SendOrderEmailParams) {
  try {
    const transporter = createMailTransporter();

    const codes = items.map((item) => toProductCode(item.id));
    const colors = await getProductColors(codes);
    const emailItems: OrderEmailItem[] = items.map((item, index) => ({
      code: codes[index],
      name: item.name,
      color: colors.get(codes[index]) ?? "",
      price: item.price,
      quantity: item.quantity,
    }));

    // Email to company
    await transporter.sendMail({
      from: process.env.NEXT_EMAIL,
      to: process.env.NEXT_EMAIL,
      subject: `Nova porudžbina - ${delivery.firstName} ${delivery.lastName}`,
      html: buildCompanyOrderHtml(delivery, emailItems, total),
      replyTo: delivery.email,
    });

    // Confirmation email to customer
    await transporter.sendMail({
      from: process.env.NEXT_EMAIL,
      to: delivery.email,
      subject: "Potvrda porudžbine - Dose",
      html: buildCustomerOrderHtml(delivery, emailItems, total),
    });

    return { success: true };
  } catch (error) {
    console.error("❌ Order email error:", error);
    return { success: false, error: "Greška pri slanju porudžbine." };
  }
}
