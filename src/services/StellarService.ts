import {
  Keypair,
  Account,
  TransactionBuilder,
  Networks,
  Operation,
  Asset,
  BASE_FEE,
  Memo,
  MemoType,
  xdr,
  Horizon
} from '@stellar/stellar-sdk';
import { Server } from '@stellar/stellar-sdk/lib/horizon';
import config from '@/config';
import { StellarAccount, EscrowContractData } from '@/types';

export class StellarService {
  private server: Server;
  private networkPassphrase: string;
  private adminKeypair: Keypair | null = null;

  constructor() {
    this.server = new Server(config.stellar.horizonUrl);
    this.networkPassphrase = config.stellar.network === 'testnet' 
      ? Networks.TESTNET 
      : Networks.PUBLIC;
    
    // Initialize admin keypair if secret is provided
    if (config.admin.walletSecret) {
      try {
        this.adminKeypair = Keypair.fromSecret(config.admin.walletSecret);
      } catch (error) {
        console.warn('⚠️ Invalid admin wallet secret provided');
      }
    }
  }

  /**
   * Get account information from Stellar network
   */
  async getAccount(accountId: string): Promise<StellarAccount> {
    try {
      const account = await this.server.loadAccount(accountId);
      return {
        accountId: account.accountId(),
        sequence: account.sequenceNumber(),
        balances: account.balances.map((balance: any) => ({
          asset_type: balance.asset_type,
          asset_code: balance.asset_code,
          asset_issuer: balance.asset_issuer,
          balance: balance.balance
        }))
      };
    } catch (error) {
      throw new Error(`Failed to load account ${accountId}: ${error}`);
    }
  }

  /**
   * Check if account exists on Stellar network
   */
  async accountExists(accountId: string): Promise<boolean> {
    try {
      await this.server.loadAccount(accountId);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get account balance for specific asset
   */
  async getBalance(accountId: string, assetCode?: string, assetIssuer?: string): Promise<string> {
    try {
      const account = await this.getAccount(accountId);
      
      if (!assetCode) {
        // Return XLM balance
        const xlmBalance = account.balances.find(b => b.asset_type === 'native');
        return xlmBalance?.balance || '0';
      }
      
      // Return specific asset balance
      const assetBalance = account.balances.find(b => 
        b.asset_code === assetCode && b.asset_issuer === assetIssuer
      );
      return assetBalance?.balance || '0';
    } catch (error) {
      throw new Error(`Failed to get balance for ${accountId}: ${error}`);
    }
  }

  /**
   * Create a new Stellar account (keypair)
   */
  createAccount(): { publicKey: string; secretKey: string } {
    const keypair = Keypair.random();
    return {
      publicKey: keypair.publicKey(),
      secretKey: keypair.secret()
    };
  }

  /**
   * Create escrow account with multi-signature setup
   */
  async createEscrowAccount(
    clientAddress: string,
    freelancerAddress: string,
    fundingAmount: string,
    assetCode: string = 'USDC',
    assetIssuer?: string
  ): Promise<{
    escrowAccountId: string;
    escrowSecretKey: string;
    transactionXDR: string;
  }> {
    try {
      // Create new escrow account
      const escrowKeypair = Keypair.random();
      const escrowAccountId = escrowKeypair.publicKey();
      
      // Load client account
      const clientAccount = await this.server.loadAccount(clientAddress);
      
      // Define the asset
      const asset = assetCode === 'XLM' 
        ? Asset.native() 
        : new Asset(assetCode, assetIssuer || this.getUSDCIssuer());
      
      // Calculate minimum balance needed (base reserve + operations)
      const baseReserve = '0.5'; // 0.5 XLM base reserve
      const minBalance = '1'; // Additional XLM for operations
      
      // Build transaction to create and configure escrow account
      const transaction = new TransactionBuilder(clientAccount, {
        fee: BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        // Create escrow account
        .addOperation(Operation.createAccount({
          destination: escrowAccountId,
          startingBalance: minBalance,
        }))
        // Fund escrow account with the specified asset
        .addOperation(Operation.payment({
          destination: escrowAccountId,
          asset: asset,
          amount: fundingAmount,
        }))
        // Set up multi-signature (client + freelancer must both sign to release funds)
        .addOperation(Operation.setOptions({
          source: escrowAccountId,
          signer: {
            ed25519PublicKey: clientAddress,
            weight: 1,
          },
        }))
        .addOperation(Operation.setOptions({
          source: escrowAccountId,
          signer: {
            ed25519PublicKey: freelancerAddress,
            weight: 1,
          },
        }))
        // Set thresholds (require 2 signatures for medium/high operations)
        .addOperation(Operation.setOptions({
          source: escrowAccountId,
          medThreshold: 2,
          highThreshold: 2,
        }))
        // Remove master key weight to prevent single-signature operations
        .addOperation(Operation.setOptions({
          source: escrowAccountId,
          masterWeight: 0,
        }))
        .setTimeout(300)
        .build();

      // Pre-sign with escrow account key
      transaction.sign(escrowKeypair);
      
      return {
        escrowAccountId,
        escrowSecretKey: escrowKeypair.secret(),
        transactionXDR: transaction.toXDR(),
      };
    } catch (error) {
      throw new Error(`Failed to create escrow account: ${error}`);
    }
  }

  /**
   * Create transaction to release funds from escrow
   */
  async createReleaseTransaction(
    escrowAccountId: string,
    freelancerAddress: string,
    amount: string,
    assetCode: string = 'USDC',
    assetIssuer?: string
  ): Promise<string> {
    try {
      const escrowAccount = await this.server.loadAccount(escrowAccountId);
      
      const asset = assetCode === 'XLM' 
        ? Asset.native() 
        : new Asset(assetCode, assetIssuer || this.getUSDCIssuer());
      
      const transaction = new TransactionBuilder(escrowAccount, {
        fee: BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(Operation.payment({
          destination: freelancerAddress,
          asset: asset,
          amount: amount,
        }))
        .setTimeout(300)
        .build();
      
      return transaction.toXDR();
    } catch (error) {
      throw new Error(`Failed to create release transaction: ${error}`);
    }
  }

  /**
   * Create transaction to refund client
   */
  async createRefundTransaction(
    escrowAccountId: string,
    clientAddress: string,
    amount: string,
    assetCode: string = 'USDC',
    assetIssuer?: string
  ): Promise<string> {
    try {
      const escrowAccount = await this.server.loadAccount(escrowAccountId);
      
      const asset = assetCode === 'XLM' 
        ? Asset.native() 
        : new Asset(assetCode, assetIssuer || this.getUSDCIssuer());
      
      const transaction = new TransactionBuilder(escrowAccount, {
        fee: BASE_FEE,
        networkPassphrase: this.networkPassphrase,
      })
        .addOperation(Operation.payment({
          destination: clientAddress,
          asset: asset,
          amount: amount,
        }))
        .setTimeout(300)
        .build();
      
      return transaction.toXDR();
    } catch (error) {
      throw new Error(`Failed to create refund transaction: ${error}`);
    }
  }

  /**
   * Submit signed transaction to Stellar network
   */
  async submitTransaction(transactionXDR: string): Promise<Horizon.HorizonApi.SubmitTransactionResponse> {
    try {
      const transaction = TransactionBuilder.fromXDR(transactionXDR, this.networkPassphrase);
      const result = await this.server.submitTransaction(transaction);
      
      if (result.successful) {
        console.log('✅ Transaction submitted successfully:', result.hash);
        return result;
      } else {
        throw new Error(`Transaction failed: ${result.result_xdr}`);
      }
    } catch (error) {
      throw new Error(`Failed to submit transaction: ${error}`);
    }
  }

  /**
   * Get transaction details
   */
  async getTransaction(txHash: string): Promise<any> {
    try {
      return await this.server.transactions().transaction(txHash).call();
    } catch (error) {
      throw new Error(`Failed to get transaction ${txHash}: ${error}`);
    }
  }

  /**
   * Monitor account for payments
   */
  watchPayments(
    accountId: string,
    callback: (payment: any) => void
  ): () => void {
    const closeHandler = this.server
      .payments()
      .forAccount(accountId)
      .cursor('now')
      .stream({
        onmessage: (payment: any) => {
          if (payment.type === 'payment') {
            callback(payment);
          }
        },
        onerror: (error: any) => {
          console.error('Payment stream error:', error);
        }
      });

    return closeHandler;
  }

  /**
   * Get USDC issuer address based on network
   */
  private getUSDCIssuer(): string {
    // These are the official USDC issuer addresses
    return config.stellar.network === 'testnet'
      ? 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5' // Testnet USDC
      : 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN'; // Mainnet USDC
  }

  /**
   * Validate Stellar address format
   */
  isValidStellarAddress(address: string): boolean {
    try {
      Keypair.fromPublicKey(address);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Fund testnet account (only works on testnet)
   */
  async fundTestnetAccount(accountId: string): Promise<boolean> {
    if (config.stellar.network !== 'testnet') {
      throw new Error('Account funding only available on testnet');
    }

    try {
      const response = await fetch(`https://friendbot.stellar.org?addr=${accountId}`);
      return response.ok;
    } catch (error) {
      console.error('Failed to fund testnet account:', error);
      return false;
    }
  }

  /**
   * Get network info
   */
  getNetworkInfo() {
    return {
      network: config.stellar.network,
      horizonUrl: config.stellar.horizonUrl,
      networkPassphrase: this.networkPassphrase,
    };
  }
}

export default StellarService;
