import { CustomerLoading } from "@/components/customer/customer-loading";

export default function PublicMenuLoading() {
  return (
    <div data-public-menu aria-busy="true">
      <style>{`body > header { display: none !important; }`}</style>
      <CustomerLoading />
    </div>
  );
}
