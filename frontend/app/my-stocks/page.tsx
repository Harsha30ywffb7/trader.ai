"use client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function MyStocksPage() {
  const router = useRouter();
  const [topGainers, setTopGainers] = useState<any[]>([]);
  const fetchSize = 20;

  const fetchStocksPopular = async () => {
    try {
      const response = await axios.get(
        `https://groww.in/v1/api/stocks_data/v2/explore/list/top?discoveryFilterTypes=POPULAR_STOCKS_MOST_BOUGHT_BY_TURNOVER&page=0&size=${fetchSize}`,
      );
      const topCompanies =
        response.data?.exploreCompanies?.POPULAR_STOCKS_MOST_BOUGHT_BY_TURNOVER || [];
      setTopGainers(topCompanies);
    } catch (err) {
      console.error("Failed to fetch my stocks", err);
    }
  };

  useEffect(() => {
    fetchStocksPopular();
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-zinc-100">My Stocks</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {topGainers?.map((comp: any) => {
          const { growwContractId, imageUrl, companyName, searchId } = comp?.company || {};
          const { dayChange, dayChangePerc } = comp?.stats || {};
          const targetId = searchId || growwContractId;

          return (
            <div
              className="border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800/80 hover:border-emerald-500/50 transition-all rounded-2xl p-4 cursor-pointer flex flex-col items-center justify-between group shadow-sm hover:shadow-emerald-500/10"
              key={growwContractId || companyName}
              onClick={() => targetId && router.push(`/indie-stocks/${targetId}`)}
            >
              {imageUrl ? (
                <img
                  className="h-12 w-12 object-cover rounded-full border border-zinc-700/50 group-hover:scale-105 transition-transform"
                  src={imageUrl}
                  alt={companyName}
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-zinc-300">
                  {companyName?.slice(0, 2).toUpperCase()}
                </div>
              )}
              <p className="my-3 text-center text-xs font-semibold text-zinc-200 line-clamp-2">
                {companyName}
              </p>
              {dayChange !== undefined && (
                <p
                  className={`${Number(dayChange) >= 0 ? "text-emerald-400" : "text-rose-400"} text-xs font-mono text-center`}
                >
                  {Number(dayChange) >= 0 ? "+" : ""}
                  {Number(dayChange).toFixed(2)} ({Number(dayChangePerc).toFixed(2)}%)
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

