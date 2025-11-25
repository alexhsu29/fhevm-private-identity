import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy, log } = deployments;

  const { deployer } = await getNamedAccounts();

  log("----------------------------------------------------");
  log("Deploying PrivateIdentityVerifier...");

  const contract = await deploy("PrivateIdentityVerifier", {
    from: deployer,
    args: [],
    log: true,
  });

  log(`PrivateIdentityVerifier deployed at: ${contract.address}`);
};

export default func;
func.tags = ["PrivateIdentityVerifier"];
