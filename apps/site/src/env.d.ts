declare module "virtual:cidzo-site" {
  const site: import("./build/contract.ts").Site;
  export default site;
}
