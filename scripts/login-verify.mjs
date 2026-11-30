const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const site = process.env.SITE_URL;
if (!email || !password || !site) {
  console.log("LOGIN_VERIFY_SKIP missing env");
  process.exit(0);
}
const res = await fetch(`${site}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
console.log("LOGIN_VERIFY", res.status);
if (res.status !== 200) process.exit(1);
