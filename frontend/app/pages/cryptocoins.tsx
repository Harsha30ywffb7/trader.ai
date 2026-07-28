"use client";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function CryptoCoins() {
  const [assets, setAssets] = useState<any[]>([]);
  const router = useRouter();
  const fetchData = async () => {
    try {
      const response = await axios.get(
        "https://coinswitch.co/pro/api/v1/futures/users/assets",
      );
      console.log(response?.data?.data?.assets);
      setAssets(response?.data?.data?.assets);
    } catch (error) {
      console.log("error in fetching all assets", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  console.log("assets", assets);
  const cyptoAssets = assets?.filter(
    (asset) => asset.market.asset_category === "CRYPTO",
  );
  console.log("cyptoAssetscyptoAssets", cyptoAssets);
  return (
    <div className="m-10 flex gap-5 overflow-hidden flex-wrap">
      {assets
        ?.filter((asset) => asset.market.asset_category === "CRYPTO")
        ?.map?.((asset: any) => {
          const symbol = asset?.asset?.symbol;

          return (
            <div
              className="w-40 border border-amber-50 rounded-2xl flex-col cursor-pointer"
              key={asset?.market_id}
              onClick={() => router.push(`/crypto-coins/${symbol}`)}
            >
              <img
                className="w-10 h-10 object-fill m-auto mt-10"
                src={asset?.asset?.logo}
                alt={asset?.asset_name}
              />
              <p className="my-3 p-2 text-wrap text-xs text-center">
                {asset?.asset_name}
              </p>
            </div>
          );
        })}
    </div>
  );
}
