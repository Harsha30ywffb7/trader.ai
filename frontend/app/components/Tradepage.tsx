"use client";
import axios from "axios";
import { useEffect, useState } from "react";

type TradeOrder = {
  E?: string | number;
  p?: string | number;
};

type TradePageProps = {
  symbol?: string;
};

export default function TradePage({ symbol = "btc,usdt" }: TradePageProps) {
  const [orderBook, setOrderBook] = useState<TradeOrder[]>([]);
  const [trades, setTrades] = useState<any[]>([]);
  const [type, setType] = useState<string>("order-book");

  let orderBookDebeouncer: any = null;

  let intervalsDepth: any = null;

  const fetchDepth = async () => {
    const response = await axios.get(
      `https://coinswitch.co/pro/api/v1/futures/depth?symbol=${encodeURIComponent(symbol)},usdt&exchange=BYBIT`,
    );

    const data = response?.data?.data;
    console.log(data);
    //   setOrderBook(Array.isArray(data) ? data : data ? [data] : []);
    setOrderBook(data);
  };

  const fetchTrade = async () => {
    const response = await axios.get(
      `https://coinswitch.co/pro/api/v1/futures/trades?symbol=${encodeURIComponent(symbol)},usdt&exchange=BYBIT`,
    );

    const tradesData = response?.data?.data;

    console.log("trades", tradesData);
    setTrades(tradesData);
    console.log("trades", tradesData);
  };

  useEffect(() => {
    fetchDepth();

    setType("order-book");
    handleTabs(type);
  }, [symbol]);

  const tabs = [
    {
      TabName: "order-book",
      "display-name": "Order Book",
    },
    {
      TabName: "trade",
      "display-name": "Trade",
    },
    {
      TabName: "chart",
      "display-name": "Chart",
    },
  ];

  const handleTabs = async (TabName: string): Promise<any> => {
    setType(TabName);
    console.log("interval depth", intervalsDepth);

    if (TabName === "order-book") {
      console.log("inside the tab", TabName);
      await fetchDepth();
      intervalsDepth = setInterval(() => {
        fetchDepth();
      }, 500);
    } else if (TabName === "trade") {
      await fetchTrade();
      intervalsDepth = setInterval(() => {
        fetchTrade();
      }, 500);
      console.log("trade clicked");
    } else {
      console.log("chart");
    }
    console.log("clicked");
  };

  useEffect(() => {
    console.log("orderBook", orderBook);
  }, [orderBook]);
  return (
    <div className="mt-15 ">
      <p className="bold">Trade Page - Order book data </p>
      <div className="flex justify-between gap-5">
        {tabs.map((tab) => {
          return (
            <button
              key={tab.TabName}
              className="bg-white text-stone-950 p-2 w-[100px] rounded-2xl cursor-pointer"
              onClick={() => handleTabs(tab.TabName)}
            >
              {tab["display-name"]}
            </button>
          );
        })}
      </div>
      <div className="w-[800px]">
        {type === "order-book" && <OrderBookUi data={orderBook} />}
        {type === "trade" && <TradeUI data={trades} />}

        {type === "chart" && <ChartUI data={[]} />}
      </div>
    </div>
  );
}

export function OrderBookUi({ data }: { data: any }) {
  console.log("orderbook ui", data);
  const askQuantity =
    data?.asks?.reduce(
      (acc: number, ask: any) => acc + Number(ask[1] || 0),
      0,
    ) || 0;

  const bidQuantity =
    data?.bids?.reduce(
      (acc: number, bid: any) => acc + Number(bid[1] || 0),
      0,
    ) || 0;

  console.log("calling it", askQuantity, bidQuantity);

  let askPercentage = (askQuantity / (askQuantity + bidQuantity)) * 100;
  let bidPercentage = 100 - askPercentage;
  return (
    <div className="bg-white text-black rounded-2xl p-4 mt-10">
      inside the orderBook
      <div className="flex h-3 w-full my-10 align-middle">
        <p className="text-xs flex pr-2 font-bold">
          Bids:{" "}
          <span className="text-green-700 font-bold">
            {Math.round(askPercentage)}%
          </span>{" "}
        </p>
        <div
          className="bg-gradient-to-r from-stone-300 to-green-600"
          style={{ width: `${askPercentage}%` }}
        ></div>
        <div
          className="bg-gradient-to-r from-red-600 to-stone-300 "
          style={{ width: `${bidPercentage}%` }}
        ></div>
        <p className="text-xs flex pl-2 font-bold">
          Asks:{" "}
          <span className="text-red-600 font-bold">
            {100 - Math.round(askPercentage)}%
          </span>
        </p>
      </div>
      <div className="flex justify-between">
        <div>
          <p className="font-bold">Bids</p>
          {data?.bids?.map((bid: any) => {
            return (
              <div
                key={bid[0]}
                className="flex gap-10 justify-between text-green-700"
              >
                <p>{bid[0]}</p>
                <p>{bid[1]}</p>
              </div>
            );
          })}
        </div>
        <div>
          <p className="font-bold">Asks</p>
          {data?.asks?.map((ask: any) => {
            return (
              <div className="flex gap-10 text-red-400">
                <p>{ask[0]}</p>
                <p>{ask[1]}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function TradeUI({ data }: { data: any[] }) {
  const formatTimeToIst = (timeStamp: number) => {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date(timeStamp));
  };
  return (
    <div className="bg-white text-black rounded-2xl p-4 mt-10">
      inside the Trade ui
      <div className="mt-10 flex justify-between">
        <div>
          <p className="font-bold">Price</p>
          {data?.map((order: any) => {
            return <p key={order.E}>{order?.p}</p>;
          })}
        </div>
        <div>
          <p className="font-bold">Quantity</p>
          {data?.map((order: any) => {
            return <p key={order.E}>{order?.q}</p>;
          })}
        </div>
        <div>
          <p className="font-bold">Time</p>
          {data?.map((order: any) => {
            return <p key={order.E}>{formatTimeToIst(order?.E)}</p>;
          })}
        </div>
      </div>
    </div>
  );
}

export function ChartUI({ data }: { data: any[] }) {
  return (
    <div className="bg-amber-50 text-black rounded-2xl p-4 mt-10">
      inside the Chart ui
    </div>
  );
}
