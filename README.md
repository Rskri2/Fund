# html-fund-me-fcc

# Requirements

- git
- Metamask
- Nodejs
- Yarn

# Hardhat Fund Me

## Quickstart

```
git clone https://github.com/Rskri2/Fund.git
cd Fund
```
## Run the backend 

```
cd hardhat-fund-me
npm install 
```
# Usage

Deploy:

```
npx hardhat deploy
```

## Testing

```
npx hardhat test
```

### Test Coverage

```
npx hardhat coverage
```


# Deployment 

```
npx hardhat deploy
```

## Scripts

After deploing you can run the scripts. 

```
npx hardhat run scripts/fund.js
```

or
```
npx hardhat run scripts/withdraw.js
```

## Estimate gas

estimate Gas cost by running:

```
npx hardhat test
```

### Estimate gas cost in USD

To get a USD estimation of gas cost, you'll need a `COINMARKETCAP_API_KEY` environment variable. 

# Linting

To check  code formatting:
    ```
    npx lint
    ```
    or, to fix: 
    ```
    npx lint:fix
    ```
# Run the frontend 
1. Open a new terminal and type the following commands
    ```
    cd ..
    cd frontend
    npm install
    ```

2. Run the file index.html. Hit the  "connect" button and connect to metamask.

# Execute a transaction

1. Open up a second terminal and run:

    ```
    cd ..
    cd hardhat-fund-me
    npx hardhat node
    ```

2. Update `constants.js` with the new contract address.

3. Connect metamask to local hardhat blockchain.

5. Input an amount in the text box, and hit `fund` button after connecting
