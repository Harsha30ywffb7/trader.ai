'use client'

import { useRouter } from "next/navigation"
type CategoryProps = {
    catName: string;
    redirectUrl: string;
};

export default function Category({catName, redirectUrl}: CategoryProps){
    const router = useRouter();
    const handleOnClick =()=>{
        router.push(redirectUrl);
    }
    return(
        <div className="border p-4 rounded-xl cursor-pointer" onClick={handleOnClick}>
            <p className="bold ">{catName}</p>
        </div>
        
    )
}
