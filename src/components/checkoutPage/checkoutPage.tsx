
"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  LockKeyhole,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const cartItems = [
  {
    id: "1",
    name: "Premium Wireless Headphones",
    variant: "Black",
    price: 2500,
    quantity: 1,
  },
  {
    id: "2",
    name: "Smart Watch Series 8",
    variant: "Silver",
    price: 3500,
    quantity: 1,
  },
];

export default function CheckoutPage() {
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [comingSoon, setComingSoon] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    postalCode: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [orderPlaced, setOrderPlaced] = useState(false);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const shipping = 100;
  const total = subtotal + shipping;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.fullName.trim().length < 3)
      newErrors.fullName = "Please enter your full name";

    if (!/^(?:\+8801|01)[3-9]\d{8}$/.test(formData.phone))
      newErrors.phone = "Enter a valid Bangladesh phone number";

    if (
      formData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    )
      newErrors.email = "Enter a valid email address";

    if (formData.address.trim().length < 10)
      newErrors.address = "Please enter your complete address";

    if (formData.city.trim().length < 2)
      newErrors.city = "Please enter your city";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    if (paymentMethod === "online") {
      setComingSoon(true);
      return;
    }
    if (paymentMethod === "offline") {
      setComingSoon(true);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer: formData,
          items: cartItems.map(({ id, quantity }) => ({
            productId: id,
            quantity,
          })),
          paymentMethod: "COD",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to place order");
      }

      setOrderPlaced(true);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
        <Card className="w-full max-w-md text-center">
          <CardContent className="space-y-5 p-8">
            <CheckCircle2 className="mx-auto size-16 text-green-600" />
            <h1 className="text-2xl font-bold">
              Order Placed Successfully!
            </h1>
            <p className="text-sm text-muted-foreground">
              Thank you for shopping with us. Your order has been received.
            </p>
            <p className="font-semibold">
              Total: ৳{total.toLocaleString("en-BD")}
            </p>
            <Button asChild className="w-full">
              <Link href="/">Continue Shopping</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            MOFHAF<span className="text-primary">.</span>
          </Link>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LockKeyhole className="size-4 text-green-600" />
            Secure Checkout
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Heading */}
        <div className="mb-8">
          <Link
            href="/cart"
            className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            Back to Cart
          </Link>

          <h1 className="text-3xl font-bold tracking-tight">
            Checkout
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Complete your order and enjoy shopping with MOFHAF.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT SIDE */}
          <div className="space-y-6 lg:col-span-7">
            {/* Customer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Package className="size-5 text-primary" />
                  Customer Information
                </CardTitle>
              </CardHeader>

              <CardContent className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label>Full Name *</Label>
                  <Input
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-destructive">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Phone Number *</Label>
                  <Input
                    name="phone"
                    placeholder="01XXXXXXXXX"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                  {errors.phone && (
                    <p className="text-xs text-destructive">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input
                    type="email"
                    name="email"
                    placeholder="example@gmail.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">
                      {errors.email}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="size-5 text-primary" />
                  Shipping Information
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>Delivery Address *</Label>
                  <Textarea
                    name="address"
                    placeholder="House number, road, area, landmark..."
                    className="min-h-24 resize-none"
                    value={formData.address}
                    onChange={handleChange}
                  />
                  {errors.address && (
                    <p className="text-xs text-destructive">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>City / District *</Label>
                    <Input
                      name="city"
                      placeholder="Dhaka"
                      value={formData.city}
                      onChange={handleChange}
                    />
                    {errors.city && (
                      <p className="text-xs text-destructive">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Postal Code</Label>
                    <Input
                      name="postalCode"
                      placeholder="3500"
                      value={formData.postalCode}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Order Notes (Optional)</Label>
                  <Textarea
                    name="notes"
                    placeholder="Special delivery instructions..."
                    value={formData.notes}
                    onChange={handleChange}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CreditCard className="size-5 text-primary" />
                  Payment Method
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Select your preferred payment method.
                </p>
              </CardHeader>

              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={setPaymentMethod}
                  className="space-y-3"
                >
                  {/* COD */}
                  <Label
                    htmlFor="cod"
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                      paymentMethod === "cod"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <RadioGroupItem value="cod" id="cod" />

                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-green-100">
                      <Banknote className="size-6 text-green-700" />
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold">Cash on Delivery</p>
                      <p className="text-xs text-muted-foreground">
                        Pay when your order arrives.
                      </p>
                    </div>

                    <Badge className="bg-green-600">Available</Badge>
                  </Label>

                  {/* Online Payment */}
                  <Label
                    htmlFor="online"
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                      paymentMethod === "online"
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <RadioGroupItem value="online" id="online" />

                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                      <CreditCard className="size-6 text-blue-700" />
                    </div>

                    <div className="flex-1">
                      <p className="font-semibold">Online Payment</p>
                      <p className="text-xs text-muted-foreground">
                        bKash, Nagad, Visa & Mastercard.
                      </p>
                    </div>

                    <Badge variant="secondary">Coming Soon</Badge>
                  </Label>
                </RadioGroup>

                {paymentMethod === "cod" && (
                  <div className="mt-4 flex gap-3 rounded-lg bg-green-50 p-4 text-sm text-green-800">
                    <ShieldCheck className="size-5 shrink-0" />
                    <p>
                      Pay safely in cash when your order is delivered.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* RIGHT SIDE */}
          <div className="lg:col-span-5">
            <Card className="lg:sticky lg:top-6">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Order Summary
                  <Badge variant="secondary">
                    {cartItems.reduce((sum, item) => sum + item.quantity, 0)} Items
                  </Badge>
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-5">
                {/* Products */}
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <ShoppingBag className="size-6 text-muted-foreground" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.variant} × {item.quantity}
                        </p>
                      </div>

                      <p className="text-sm font-semibold">
                        ৳{(item.price * item.quantity).toLocaleString("en-BD")}
                      </p>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Price */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>৳{subtotal.toLocaleString("en-BD")}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Shipping Charge
                    </span>
                    <span>৳{shipping.toLocaleString("en-BD")}</span>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between text-base font-bold">
                    <span>Total</span>
                    <span className="text-xl text-primary">
                      ৳{total.toLocaleString("en-BD")}
                    </span>
                  </div>
                </div>

                {/* Place Order */}
                <Button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="h-12 w-full text-base font-semibold"
                >
                  {loading ? (
                    "Processing..."
                  ) : (
                    <>
                      <Truck className="mr-2 size-5" />
                      Place Order
                    </>
                  )}
                </Button>

                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="size-4 text-green-600" />
                  Secure and safe checkout
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Coming Soon Dialog */}
      <Dialog open={comingSoon} onOpenChange={setComingSoon}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <div className="mx-auto mb-3 flex size-16 items-center justify-center rounded-full bg-blue-100">
              <CreditCard className="size-8 text-blue-600" />
            </div>

            <DialogTitle className="text-center text-xl">
              Online Payment Coming Soon!
            </DialogTitle>

            <DialogDescription className="text-center">
              We are working on online payment integration.
              bKash, Nagad, Visa and Mastercard will be available soon.
              Please choose Cash on Delivery for now.
            </DialogDescription>
          </DialogHeader>

          <Button
            onClick={() => {
              setComingSoon(false);
              setPaymentMethod("cod");
            }}
          >
            Continue with Cash on Delivery
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
