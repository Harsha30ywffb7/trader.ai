"use client";
import axios from "axios";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type OrderLevel = {
  orderCount: number;
  price: number;
  qty: number;
};

type OrderBook = {
  buyBook: Record<string, OrderLevel>;
  sellBook: Record<string, OrderLevel>;
  symbol: string;
};

export default function CompanyStockPage() {
  const { id } = useParams();
  const [companyDetails, setCompanyDetails] = useState<any>(null);
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchStockData = async () => {
      try {
        const response = await axios.get(
          `https://groww.in/v1/api/stocks_data/v1/company/search_id/${id}?fields=COMPANY_HEADER&page=0&size=10`,
        );
        const header = response.data.header;
        setCompanyDetails(header);

        if (header?.bseTradingSymbol) {
          const obRes = await axios.get(
            `https://groww.in/v1/api/stocks_data/v1/tr_live_book/exchange/NSE/segment/CASH/${header.bseTradingSymbol}/latest`,
          );
          setOrderBook(obRes.data);
        }
      } catch (err) {
        console.error("Failed to fetch stock data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStockData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-zinc-400">Loading...</p>
      </div>
    );
  }

  if (!companyDetails) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-zinc-400">No data found</p>
      </div>
    );
  }

  const buyLevels = orderBook
    ? Object.entries(orderBook.buyBook).sort(([a], [b]) => Number(a) - Number(b))
    : [];
  const sellLevels = orderBook
    ? Object.entries(orderBook.sellBook).sort(([a], [b]) => Number(a) - Number(b))
    : [];

  const totalBuyQty = buyLevels.reduce((acc, [, l]) => acc + l.qty, 0);
  const totalSellQty = sellLevels.reduce((acc, [, l]) => acc + l.qty, 0);
  const maxQty = Math.max(totalBuyQty, totalSellQty, 1);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center gap-4 mb-8">
        {companyDetails.logoUrl && (
          <img
            src={companyDetails.logoUrl}
            alt={companyDetails.displayName}
            className="h-16 w-16 rounded-full object-cover"
          />
        )}
        <div>
          <h1 className="text-3xl font-bold">{companyDetails.displayName}</h1>
          <p className="text-zinc-400 text-sm">{companyDetails.shortName}</p>
          {companyDetails.industryName && (
            <p className="text-xs text-zinc-500">{companyDetails.industryName}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <div className="rounded-2xl border border-zinc-800 p-3">
          <p className="text-zinc-400 text-xs uppercase">NSE</p>
          <p className="text-sm font-semibold mt-1">{companyDetails.nseTradingSymbol}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-3">
          <p className="text-zinc-400 text-xs uppercase">BSE</p>
          <p className="text-sm font-semibold mt-1">{companyDetails.bseTradingSymbol}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-3">
          <p className="text-zinc-400 text-xs uppercase">ISIN</p>
          <p className="text-sm font-semibold mt-1">{companyDetails.isin}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-3">
          <p className="text-zinc-400 text-xs uppercase">F&O</p>
          <p className="text-sm font-semibold mt-1">{companyDetails.isFnoEnabled ? "Enabled" : "N/A"}</p>
        </div>
      </div>

      {orderBook && (
        <div className="rounded-2xl border border-zinc-800 p-4">
          <p className="text-lg font-semibold mb-4">Order Book — {orderBook.symbol}</p>

          <div className="flex h-3 w-full mb-6 rounded-full overflow-hidden">
            <div
              className="bg-green-600 transition-all"
              style={{ width: `${(totalBuyQty / (totalBuyQty + totalSellQty)) * 100}%` }}
            />
            <div
              className="bg-red-600 transition-all"
              style={{ width: `${(totalSellQty / (totalBuyQty + totalSellQty)) * 100}%` }}
            />
          </div>

          <div className="flex justify-between items-center mb-2 text-xs text-zinc-400 uppercase tracking-wide">
            <span>Bids ({totalBuyQty})</span>
            <span>Price</span>
            <span>Asks ({totalSellQty})</span>
          </div>

          <div className="space-y-1">
            {sellLevels.reverse().map(([level, ask]) => (
              <div key={`ask-${level}`} className="flex items-center text-sm relative h-7">
                <div
                  className="absolute right-0 top-0 h-full bg-red-600/20 rounded"
                  style={{ width: `${(ask.qty / maxQty) * 100}%` }}
                />
                <div className="flex w-full justify-between relative z-10 px-2">
                  <span className="w-1/3" />
                  <span className="w-1/3 text-center font-medium">{ask.price.toFixed(2)}</span>
                  <span className="w-1/3 text-right text-red-400">
                    {ask.qty} ({ask.orderCount})
                  </span>
                </div>
              </div>
            ))}

            <div className="border-t border-zinc-700 my-2" />

            {buyLevels.map(([level, bid]) => (
              <div key={`bid-${level}`} className="flex items-center text-sm relative h-7">
                <div
                  className="absolute left-0 top-0 h-full bg-green-600/20 rounded"
                  style={{ width: `${(bid.qty / maxQty) * 100}%` }}
                />
                <div className="flex w-full justify-between relative z-10 px-2">
                  <span className="w-1/3 text-left text-green-400">
                    {bid.qty} ({bid.orderCount})
                  </span>
                  <span className="w-1/3 text-center font-medium">{bid.price.toFixed(2)}</span>
                  <span className="w-1/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
