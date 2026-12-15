import site from "@/config/site.json";
import { pickLatest, readData } from "@/lib/data";
import type { FacebookPost, InstagramPost, Release, Video } from "@/lib/types";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Bio from "@/components/Bio";
import Releases from "@/components/Releases";
import Videos from "@/components/Videos";
import Social from "@/components/Social";
import Footer from "@/components/Footer";

export default async function Home() {
  const [videos, spotify, instagram, facebook] = await Promise.all([
    readData<Video>("youtube"),
    readData<Release>("spotify"),
    readData<InstagramPost>("instagram"),
    readData<FacebookPost>("facebook"),
  ]);

  // Sans API Spotify, on se rabat sur la liste manuelle de site.json
  const releases: Release[] = spotify.length ? spotify : (site.spotify.releases as Release[]);

  const latest = pickLatest(releases, videos);

  return (
    <>
      <Header />
      <main>
        <Hero latest={latest} />
        <Bio />
        <Releases releases={releases} />
        <Videos videos={videos} />
        <Social instagram={instagram} facebook={facebook} />
      </main>
      <Footer />
    </>
  );
}
