import CompanyStocks from "@/app/components/CompanyStocks";

type CompanyStockPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CompanyStockPage({
  params,
}: CompanyStockPageProps) {
  const { id } = await params;

  return (
    <div>
      <p className="m-6 text-sm text-zinc-500">Company id: {id}</p>
      <CompanyStocks />
    </div>
  );
}
