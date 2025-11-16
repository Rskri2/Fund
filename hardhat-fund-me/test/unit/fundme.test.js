const { deployments, ethers, getNamedAccounts, network } = require("hardhat");
const { assert, expect } = require("chai");

const { developmentChains } = require("../../helper-hardhat-config");

!developmentChains.includes(network.name)
  ? describe.skip
  : describe("Fund me", async function () {
      let fundMe, deployer, mockV3Aggregator;
      const sendValue = ethers.parseEther("1");

      beforeEach(async function () {
        deployer = (await getNamedAccounts()).deployer;
        await deployments.fixture(["all"]);
        fundMe = await ethers.getContract("FundMe", deployer);
        mockV3Aggregator = await ethers.getContract(
          "MockV3Aggregator",
          deployer
        );
      });

      describe("constructor", async function () {
        it("sets the aggregator correctly", async function () {
          const response = await fundMe.getPriceFeed();
          const address = await mockV3Aggregator.getAddress();
          assert.equal(response, address);
        });
      });

      describe("fund", async function () {
        it("Fails if you don't have enough ETH", async function () {
          await expect(fundMe.fund()).to.be.revertedWith("Did'nt send enough!");
        });

        it("updated the amount funded data structure", async function () {
          await fundMe.fund({ value: sendValue });
          const response = await fundMe.getAddressToAmountFunded(deployer);

          assert.equal(response.toString(), sendValue.toString());
        });

        it("Adds funder to the array of funders", async function () {
          await fundMe.fund({ value: sendValue });
          const funder = await fundMe.getFunder(0);
          assert.equal(funder, deployer);
        });
      });

      describe("withdraw", async function () {
        beforeEach(async function () {
          await fundMe.fund({ value: sendValue });
        });

        it("withdraw ETH from a single funder", async function () {
          const fundMeAddress = await fundMe.getAddress();
          const startingFundMeBalance = await ethers.provider.getBalance(
            fundMeAddress
          );
          const startingDeployerBalance = await ethers.provider.getBalance(
            deployer
          );

          const transactionResponse = await fundMe.withdraw();
          const transactionReceipt = await transactionResponse.wait(1);

          const { gasUsed, gasPrice } = transactionReceipt;
          const gasCost = gasPrice * gasUsed;

          const endingFundMeBalance = await ethers.provider.getBalance(
            fundMeAddress
          );
          const endingDeployerBalance = await ethers.provider.getBalance(
            deployer
          );

          assert.equal(endingFundMeBalance, "0");
          assert.equal(
            (endingDeployerBalance + gasCost).toString(),
            (startingFundMeBalance + startingDeployerBalance).toString()
          );
        });

        it("allows us to withdraw from multiple funders", async function () {
          const accounts = await ethers.getSigners();
          for (let i = 1; i < 6; i++) {
            const fundMeConnectedContract = await fundMe.connect(accounts[i]);
            await fundMeConnectedContract.fund({ value: sendValue });
          }
          const fundMeAddress = await fundMe.getAddress();
          const startingFundMeBalance = await ethers.provider.getBalance(
            fundMeAddress
          );
          const startingDeployerBalance = await ethers.provider.getBalance(
            deployer
          );

          const transactionResponse = await fundMe.withdraw();
          const transactionReceipt = await transactionResponse.wait(1);

          const { gasUsed, gasPrice } = transactionReceipt;
          const gasCost = gasPrice * gasUsed;

          const endingFundMeBalance = await ethers.provider.getBalance(
            fundMeAddress
          );
          const endingDeployerBalance = await ethers.provider.getBalance(
            deployer
          );

          assert.equal(endingFundMeBalance, "0");
          assert.equal(
            (endingDeployerBalance + gasCost).toString(),
            (startingFundMeBalance + startingDeployerBalance).toString()
          );
          await expect(fundMe.getFunder(0)).to.be.reverted;
          for (let i = 1; i < 6; i++) {
            assert.equal(
              await fundMe.getAddressToAmountFunded(accounts[i].address),
              0
            );
          }
        });

        it("Only allows owner to withdraw", async function () {
          const accounts = await ethers.getSigners();

          const attacker = accounts[1];
          const attackerConnectedAccount = await fundMe.connect(attacker);
          await expect(
            attackerConnectedAccount.withdraw()
          ).to.be.revertedWithCustomError(
            attackerConnectedAccount,
            "FundMe__NotOwner"
          );
        });
      });
    });
