"use client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export const IndieStocksList = () => {
  const router = useRouter();
  const [topGainers, setTopGainers] = useState<any[]>([]);
  const [allCompanies, setAllCompanies] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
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
      console.error("Failed to fetch popular stocks", err);
    }
  };

  const fetchStocks = async (query = "") => {
    try {
      setIsSearching(true);
      const response = await axios.get(
        `https://groww.in/v1/api/search/v3/query/global_v2/st_query_global_v3?entity_type=stocks&from=0&is_us_stocks=0&query=${encodeURIComponent(query)}&size=12&web=true`,
      );
      setAllCompanies(response?.data?.data?.content || []);
    } catch (err) {
      console.error("Failed to search stocks", err);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    fetchStocksPopular();
    fetchStocks("");
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    fetchStocks(val);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Most Traded Stocks Section */}
      <h2 className="text-2xl font-bold mb-6 text-zinc-100">Most Traded Stocks</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-12">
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

      {/* All Stocks & Live Search Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-zinc-100">Search Stocks</h2>
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search company or symbol (e.g. Kalyan)..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors"
          />
          {isSearching && (
            <span className="absolute right-3 top-3 text-xs text-zinc-400 animate-pulse">
              Searching...
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {allCompanies?.map((comp: any) => {
          const { title, groww_contract_id, id, search_id, company_short_name } = comp;
          const targetId = search_id || id;

          return (
            <div
              className="border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800/80 hover:border-emerald-500/50 transition-all rounded-2xl p-4 cursor-pointer flex flex-col items-center justify-between group shadow-sm hover:shadow-emerald-500/10"
              key={groww_contract_id || id || title}
              onClick={() => targetId && router.push(`/indie-stocks/${targetId}`)}
            >
              <div className="h-10 w-10 rounded-full bg-emerald-950/40 border border-emerald-800/50 flex items-center justify-center font-bold text-emerald-400 group-hover:scale-105 transition-transform text-xs">
                {(company_short_name || title)?.slice(0, 2).toUpperCase()}
              </div>
              <p className="mt-3 text-center text-xs font-semibold text-zinc-200 line-clamp-2">
                {title || company_short_name}
              </p>
              <p className="mt-1 text-[10px] text-zinc-500 uppercase tracking-wider font-mono">
                Click for Order Book →
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

