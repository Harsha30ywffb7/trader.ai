"use client";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function MyStocksPage() {
  const router = useRouter();
  const [topGainers, setTopGainers] = useState([]);
  const fetchSize = 20;

  const fetchStocksPopular = async () => {
    const response = await axios.get(
      `https://groww.in/v1/api/stocks_data/v2/explore/list/top?discoveryFilterTypes=POPULAR_STOCKS_MOST_BOUGHT_BY_TURNOVER&page=0&size=${fetchSize}`,
    );
    const topCompanies =
      response.data.exploreCompanies.POPULAR_STOCKS_MOST_BOUGHT_BY_TURNOVER;
    setTopGainers(topCompanies);
  };

  useEffect(() => {
    fetchStocksPopular();
  }, []);

  return (
    <div>
      <p className="text-2xl font-bold mt-10 ml-10">My Stocks</p>
      <div className="flex m-10 gap-10 overflow-hidden flex-wrap">
        {topGainers?.map((comp: any) => {
          const { growwContractId, imageUrl, companyName } = comp?.company;
          const { dayChange, dayChangePerc } = comp?.stats;
          return (
            <div
              className="w-40 border border-amber-50 rounded-2xl gap-10 cursor-pointer"
              key={growwContractId}
            >
              <img
                className="h-10 w-10 object-cover rounded-full justify-center mx-auto mt-10"
                src={imageUrl}
                alt={companyName}
              />
              <p className="my-4 text-center text-xs">{companyName}</p>
              <p
                className={`${Number(dayChange) > 0 ? "text-green-500" : "text-red-500"} text-xs text-center`}
              >
                {Number(dayChange) > 0 ? "+" : ""}
                {dayChange.toFixed(2)}
                {"("}
                {dayChangePerc.toFixed(2)}
                {")"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
