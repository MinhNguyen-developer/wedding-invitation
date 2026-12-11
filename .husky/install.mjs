if (process.env.NODE_ENV !== "production" && process.env.CI !== "true") {
  const { default: installHusky } = await import("husky");
  const result = installHusky();
  if (result) console.log(result);
}
