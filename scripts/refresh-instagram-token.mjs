// Prolonge le jeton Instagram de 60 jours et affiche le résultat.
// Usage : npm run refresh:instagram  (lit INSTAGRAM_ACCESS_TOKEN dans .env.local)

const token = process.env.INSTAGRAM_ACCESS_TOKEN;
if (!token) {
  console.error("INSTAGRAM_ACCESS_TOKEN absent (.env.local ou variable d'environnement).");
  process.exit(1);
}

const res = await fetch(
  `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`,
);
const data = await res.json();
if (!res.ok) {
  console.error("Échec :", data);
  process.exit(1);
}

const days = Math.round(data.expires_in / 86400);
console.log(`Jeton valable encore ${days} jours.`);
if (data.access_token !== token) {
  console.log("Nouveau jeton (à reporter dans .env.local et dans les secrets GitHub) :");
  console.log(data.access_token);
}
