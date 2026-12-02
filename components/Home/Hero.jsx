import { getCachedFestivity } from "@/cache/CachedData";
import HeroWrapper from "../Wrappers/HeroWrapper";

const Hero = async () => {
  // null when the read failed (see cache/CachedData.js): no festive effect.
  const festivity = await getCachedFestivity();

  return <HeroWrapper festivity={festivity} />;
};

export default Hero;
