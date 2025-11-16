import { ethers } from "./ethers-5.6.esm.min.js";
import { abi, contractAddress } from "./constants.js";

const connectButton = document.getElementById("connect-button");
const fundButton = document.getElementById("fund-button");
const balanceButton = document.getElementById("balance-button");
const withdrawButton = document.getElementById("withdraw-button");

connectButton.onclick = connect;
fundButton.onclick = fund;
balanceButton.onclick = getBalance;
withdrawButton.onclick = withdraw;

async function connect() {
  if (typeof window.ethereum !== undefined) {
    try {
      await ethereum.request({ method: "eth_requestAccounts" });
      console.log("Connected");
      connectButton.innerHTML = "Connected";
    } catch (error) {
      console.log(error);
    }
  } else {
    console.log("No metamask");
    connectButton.innerHTML = "Please install Metamask";
  }
}

async function fund() {
  const ethAmount = document.getElementById("fund-amount").value
  console.log(`Funding with ethAmount ${ethAmount}`);
  if (typeof window.ethereum !== undefined) {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(contractAddress, abi, signer);
    try {
      const transactionResponse = await contract.fund({ value: ethers.utils.parseEther(ethAmount) });
      await listenForTransactionMine(transactionResponse, provider);
    } catch (error) {
      console.log(error);
    }
  } else{
    fundButton.innerHTML = "Please install Metamask";
  }
}

async function withdraw() {
  if (typeof window.ethereum !== undefined) {
    console.log("Withdrawing...");
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(contractAddress, abi, signer);
    try {
      const transactionResponse = await contract.withdraw();
      await listenForTransactionMine(transactionResponse, provider);
    } catch (error) {
      console.log(error);
    }
  } else{
    withdrawButton.innerHTML = "Please install Metamask"
  }
}
async function getBalance() {
  if (typeof window.ethereum !== undefined) {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const balance = await provider.getBalance(contractAddress);
    console.log(ethers.utils.formatEther(balance));
  } 
  else{
    balanceButton.innerHTML = "Please install Metamask"
  }
}
function listenForTransactionMine(transactionResponse, provider) {
  console.log(`Mining ${transactionResponse.hash}...`);
  return new Promise((resolve, reject) => {
    try{
      provider.once(transactionResponse.hash, (transactionReceipt) => {
        console.log(
          `Completed with ${transactionReceipt.confirmations} confimrations`
        );
        resolve();
      });

    } catch(error){
      reject(error)
    }
  });
}
