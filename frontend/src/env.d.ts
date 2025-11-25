/// <reference types="vite/client" />
declare module "@zama-fhe/relayer-sdk";
declare module "@zama-fhe/relayer-sdk/web";

declare module "*.vue" {
  import { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}