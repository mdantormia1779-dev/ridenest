import Banner from "../Components/Homepage/Banner";
import Featured from "../Components/Homepage/Featured";
import Popular from "../Components/Homepage/Popular";
import Popularmotors from "../Components/Homepage/Popularmotors";
import RideNestSections from "../Components/Homepage/RideNestSections";

export default function Home() {
  return (
   <div>
    <Banner />
    <Popular />
    <Featured />
    <Popularmotors />
    <RideNestSections />
   </div> 
  );
}
