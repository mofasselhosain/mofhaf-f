import CheckoutPage from "@/components/checkoutPage/checkoutPage";
import Footer from "@/components/share/footer/footer";
import MofhafHeader from "@/components/share/top-header/top-header";

export default function CheckoutePagesFrom() {
  return (
    <div>
 <MofhafHeader/>
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
   <CheckoutPage></CheckoutPage>
    </div>
     <Footer></Footer>
    </div>
  );
}