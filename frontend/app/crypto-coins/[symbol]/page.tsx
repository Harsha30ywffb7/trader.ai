import TradePage from "@/app/components/Tradepage";

type CryptoCoinTradePageProps = {
  params: Promise<{
    symbol: string;
  }>;
};

export default async function CryptoCoinTradePage({
  params,
}: CryptoCoinTradePageProps) {
  const { symbol } = await params;

  return <TradePage symbol={symbol} />;
}
