import Category from "./components/Category";
import TradePage from "./components/Tradepage";

export default function Home() {
  return (
    <div className=" items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <div className="items-center gap-6 text-center sm:items-start sm:text-left my-10">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            To get started, Trader.ai
          </h1>
        </div>
        <div className="flex flex-row gap-4 text-base font-medium sm:flex-row">
          {/* definetly from the coinswitch */}
          <Category catName="CryptoCoins" redirectUrl={"/crypto-coins"} />
          <Category catName="Indie Stocks" redirectUrl={"/indie-stocks"} />
          <Category catName="My stocks" redirectUrl={"/my-stocks"} />
          {/* takes from the grow or coinswitch */}
          <Category catName={"Top Traded"} redirectUrl={"/top-traded"} />
        </div>

        {/* <TradePage /> */}
      </main>
    </div>
  );
}
