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
  tsInMillis?: number;
};

export default function CompanyStockPage() {
  const { id } = useParams();
  const [companyDetails, setCompanyDetails] = useState<any>(null);
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isPolling, setIsPolling] = useState(false);

  useEffect(() => {
    if (!id) return;

    // Create an AbortController instance for cancelling fetch calls on unmount/page change
    const controller = new AbortController();
    let intervalId: NodeJS.Timeout | null = null;
    const fetchStockData = async () => {
      try {
        const response = await axios.get(
          `https://groww.in/v1/api/stocks_data/v1/company/search_id/${id}?fields=COMPANY_HEADER&page=0&size=10`,
          { signal: controller.signal }
        );
        const header = response.data?.header;
        setCompanyDetails(header);

        // Groww expects nseScriptCode or bseTradingSymbol for live book endpoint
        const symbol = header?.nseScriptCode || header?.bseTradingSymbol || header?.searchId;

        if (symbol) {
          const fetchOrderBook = async () => {
            try {
              const obRes = await axios.get(
                `https://groww.in/v1/api/stocks_data/v1/tr_live_book/exchange/NSE/segment/CASH/${symbol}/latest`,
                { signal: controller.signal }
              );
              setOrderBook(obRes.data);
              setLastUpdated(new Date());
              setIsPolling(true);
            } catch (err: any) {
              if (axios.isCancel(err) || err.name === "CanceledError" || err.name === "AbortError") {
                return;
              }
              console.error("Failed to fetch order book", err);
            }
          };

          // Fetch order book immediately once
          await fetchOrderBook();

          // Poll live order book every 2.5 seconds
          intervalId = setInterval(fetchOrderBook, 2500);
        }
      } catch (err: any) {
        if (axios.isCancel(err) || err.name === "CanceledError" || err.name === "AbortError") {
          return;
        }
        console.error("Failed to fetch stock header details", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStockData();

    // Clean up when user navigates away or id changes
    return () => {
      if (intervalId) clearInterval(intervalId);
      controller.abort();
      setIsPolling(false);
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-zinc-400 animate-pulse">Loading company stock data...</p>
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
            className="h-16 w-16 rounded-full object-cover border border-zinc-800"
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
          <p className="text-zinc-400 text-xs uppercase">NSE Symbol</p>
          <p className="text-sm font-semibold mt-1">{companyDetails.nseScriptCode || companyDetails.nseTradingSymbol || "N/A"}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-3">
          <p className="text-zinc-400 text-xs uppercase">BSE Code</p>
          <p className="text-sm font-semibold mt-1">{companyDetails.bseScriptCode || companyDetails.bseTradingSymbol || "N/A"}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-3">
          <p className="text-zinc-400 text-xs uppercase">ISIN</p>
          <p className="text-sm font-semibold mt-1">{companyDetails.isin || "N/A"}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800 p-3">
          <p className="text-zinc-400 text-xs uppercase">F&O Status</p>
          <p className="text-sm font-semibold mt-1">{companyDetails.isFnoEnabled ? "Enabled" : "N/A"}</p>
        </div>
      </div>

      {orderBook && (
        <div className="rounded-2xl border border-zinc-800 p-5 bg-zinc-950/40">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                Order Book — {orderBook.symbol}
                {isPolling && (
                  <span className="flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/50 rounded-full">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                    LIVE
                  </span>
                )}
              </h2>
              {lastUpdated && (
                <p className="text-xs text-zinc-500 mt-0.5">
                  Polling every 2.5s • Last updated: {lastUpdated.toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>

          <div className="flex h-3 w-full mb-6 rounded-full overflow-hidden bg-zinc-800">
            <div
              className="bg-emerald-500 transition-all duration-300"
              style={{ width: `${(totalBuyQty / (totalBuyQty + totalSellQty || 1)) * 100}%` }}
            />
            <div
              className="bg-rose-500 transition-all duration-300"
              style={{ width: `${(totalSellQty / (totalBuyQty + totalSellQty || 1)) * 100}%` }}
            />
          </div>

          <div className="flex justify-between items-center mb-2 text-xs text-zinc-400 uppercase tracking-wide px-2 font-mono">
            <span>Bids ({totalBuyQty})</span>
            <span>Price</span>
            <span>Asks ({totalSellQty})</span>
          </div>

          <div className="space-y-1">
            {sellLevels.slice().reverse().map(([level, ask]) => (
              <div key={`ask-${level}`} className="flex items-center text-sm relative h-7">
                <div
                  className="absolute right-0 top-0 h-full bg-rose-500/15 rounded transition-all duration-300"
                  style={{ width: `${(ask.qty / maxQty) * 100}%` }}
                />
                <div className="flex w-full justify-between relative z-10 px-2 font-mono">
                  <span className="w-1/3" />
                  <span className="w-1/3 text-center font-medium text-zinc-200">{ask.price.toFixed(2)}</span>
                  <span className="w-1/3 text-right text-rose-400 font-semibold">
                    {ask.qty} <span className="text-xs text-zinc-500 font-normal">({ask.orderCount})</span>
                  </span>
                </div>
              </div>
            ))}

            <div className="border-t border-zinc-800 my-2" />

            {buyLevels.map(([level, bid]) => (
              <div key={`bid-${level}`} className="flex items-center text-sm relative h-7">
                <div
                  className="absolute left-0 top-0 h-full bg-emerald-500/15 rounded transition-all duration-300"
                  style={{ width: `${(bid.qty / maxQty) * 100}%` }}
                />
                <div className="flex w-full justify-between relative z-10 px-2 font-mono">
                  <span className="w-1/3 text-left text-emerald-400 font-semibold">
                    {bid.qty} <span className="text-xs text-zinc-500 font-normal">({bid.orderCount})</span>
                  </span>
                  <span className="w-1/3 text-center font-medium text-zinc-200">{bid.price.toFixed(2)}</span>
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
