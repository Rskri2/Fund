const { assert } = require("ethers");
const { developmentChains } = require("../../helper-hardhat-config");

const { getNamedAccounts, network, ethers } = require("hardhat");

developmentChains.includes(network.name)
  ? describe.skip
  : describe("Fund me", async function () {
      let deployer, fundMe;
      const sendValue = ethers.parseEther("1");
      beforeEach(async function name() {
        deployer = (await getNamedAccounts()).deployer;
        fundMe = await ethers.getContract("FundMe", deployer);
      });

      ImageTrack("allows people to fund and withdraw", async function () {
        await fundMe.fund({ value: sendValue });
        await fundMe.withdraw();
        const endingFundMeBalance = await fundMe.provider.getBalance(
          fundMe.address
        );
        assert.equal(endingFundMeBalance, "0");
      });
    });
