import { NextResponse } from "next/server";
import { siteOrigin } from "@/lib/siteUrl";
import { stripe } from "@/lib/stripe";
import { checkoutCurrency } from "@/lib/pricing";
import { getCurrentUser } from "@/lib/supabase/current-user";
import { createServiceClient } from "@/lib/supabase/service";
import { attributeReferral } from "@/lib/referrals";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = await request.json();
  const plan = body.plan === "yearly" ? "yearly" : "monthly";
  const priceId =
    plan === "yearly" ? process.env.STRIPE_PRICE_YEARLY! : process.env.STRIPE_PRICE_MONTHLY!;

  const origin = siteOrigin(request);

  const service = createServiceClient();
  await attributeReferral(service, user, request.headers.get("cookie")).catch(() => {});
  const { data: subscription } = await service
    .from("subscriptions")
    .select("stripe_customer_id, stripe_subscription_id, status")
    .eq("user_id", user.id)
    .maybeSingle();

  const hasStripeSubscription =
    Boolean(subscription?.stripe_subscription_id) &&
    (subscription?.status === "active" || subscription?.status === "trialing");

  if (hasStripeSubscription) {
    return NextResponse.json(
      { error: "You already have a subscription. Manage it from the billing portal instead." },
      { status: 400 },
    );
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      ...(subscription?.stripe_customer_id ? {} : checkoutCurrency(body.currency)),
      customer: subscription?.stripe_customer_id ?? undefined,
      customer_email: subscription?.stripe_customer_id ? undefined : user.email,
      client_reference_id: user.id,
      line_items: [{ price: priceId, quantity: 1 }],
      subscription_data: {
        trial_period_days: 14,
        metadata: { supabase_user_id: user.id },
      },
      payment_method_collection: "always",
      managed_payments: { enabled: false },
      success_url: `${origin}/dashboard/settings?tab=billing&billing=success`,
      cancel_url: `${origin}/dashboard/settings?tab=billing&billing=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout session creation failed:", error);
    const message = "Could not start checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
