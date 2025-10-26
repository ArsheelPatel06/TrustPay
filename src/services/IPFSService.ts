// Temporarily disable IPFS import due to package compatibility issues
// import { create, IPFSHTTPClient } from 'ipfs-http-client';
import config from '@/config';

export interface IPFSUploadResult {
  hash: string;
  size: number;
  url: string;
}

export interface IPFSFileInfo {
  name: string;
  hash: string;
  size: number;
  type: string;
}

export class IPFSService {
  // private client: IPFSHTTPClient;
  private gatewayUrl: string;

  constructor() {
    // Initialize IPFS client
    const clientConfig: any = {
      host: config.ipfs.host,
      port: config.ipfs.port,
      protocol: config.ipfs.protocol,
    };

    // Add authentication if provided (for Infura)
    if (config.ipfs.projectId && config.ipfs.projectSecret) {
      const auth = 'Basic ' + Buffer.from(
        config.ipfs.projectId + ':' + config.ipfs.projectSecret
      ).toString('base64');
      
      clientConfig.headers = {
        authorization: auth,
      };
    }

    // this.client = create(clientConfig);
    this.gatewayUrl = this.getGatewayUrl();
  }

  /**
   * Upload file to IPFS
   */
  async uploadFile(file: Buffer, fileName: string): Promise<IPFSUploadResult> {
    try {
      // Mock IPFS upload - TODO: Implement real IPFS when package is fixed
      const mockHash = 'Qm' + Math.random().toString(36).substring(2, 15);
      const url = this.getFileUrl(mockHash);

      return {
        hash: mockHash,
        size: file.length,
        url,
      };
    } catch (error) {
      throw new Error(`Failed to upload file to IPFS: ${error}`);
    }
  }

  /**
   * Upload multiple files to IPFS
   */
  async uploadFiles(files: { name: string; content: Buffer }[]): Promise<IPFSUploadResult[]> {
    try {
      const results: IPFSUploadResult[] = [];

      for (const file of files) {
        const result = await this.uploadFile(file.content, file.name);
        results.push(result);
      }

      return results;
    } catch (error) {
      throw new Error(`Failed to upload files to IPFS: ${error}`);
    }
  }

  /**
   * Upload JSON data to IPFS
   */
  async uploadJSON(data: any, fileName?: string): Promise<IPFSUploadResult> {
    try {
      const jsonString = JSON.stringify(data, null, 2);
      const buffer = Buffer.from(jsonString, 'utf-8');
      const name = fileName || `data-${Date.now()}.json`;

      return await this.uploadFile(buffer, name);
    } catch (error) {
      throw new Error(`Failed to upload JSON to IPFS: ${error}`);
    }
  }

  /**
   * Download file from IPFS
   */
  async downloadFile(hash: string): Promise<Buffer> {
    try {
      // Mock download - TODO: Implement real IPFS when package is fixed
      const mockData = Buffer.from(`Mock file content for hash: ${hash}`);
      return mockData;
    } catch (error) {
      throw new Error(`Failed to download file from IPFS: ${error}`);
    }
  }

  /**
   * Download and parse JSON from IPFS
   */
  async downloadJSON(hash: string): Promise<any> {
    try {
      const buffer = await this.downloadFile(hash);
      const jsonString = buffer.toString('utf-8');
      return JSON.parse(jsonString);
    } catch (error) {
      throw new Error(`Failed to download JSON from IPFS: ${error}`);
    }
  }

  /**
   * Get file information from IPFS
   */
  async getFileInfo(hash: string): Promise<IPFSFileInfo> {
    try {
      // Mock file info - TODO: Implement real IPFS when package is fixed
      return {
        name: hash,
        hash,
        size: 1024, // Mock size
        type: 'file',
      };
    } catch (error) {
      throw new Error(`Failed to get file info from IPFS: ${error}`);
    }
  }

  /**
   * Check if file exists on IPFS
   */
  async fileExists(hash: string): Promise<boolean> {
    try {
      // Mock file existence check - TODO: Implement real IPFS when package is fixed
      return hash.startsWith('Qm'); // Simple mock check
    } catch (error) {
      return false;
    }
  }

  /**
   * Pin file to IPFS (prevent garbage collection)
   */
  async pinFile(hash: string): Promise<void> {
    try {
      // Mock pin operation - TODO: Implement real IPFS when package is fixed
      console.log(`Mock: Pinned file ${hash}`);
    } catch (error) {
      throw new Error(`Failed to pin file to IPFS: ${error}`);
    }
  }

  /**
   * Unpin file from IPFS
   */
  async unpinFile(hash: string): Promise<void> {
    try {
      // Mock unpin operation - TODO: Implement real IPFS when package is fixed
      console.log(`Mock: Unpinned file ${hash}`);
    } catch (error) {
      throw new Error(`Failed to unpin file from IPFS: ${error}`);
    }
  }

  /**
   * List pinned files
   */
  async listPinnedFiles(): Promise<string[]> {
    try {
      // Mock pinned files list - TODO: Implement real IPFS when package is fixed
      return ['QmMockHash1', 'QmMockHash2', 'QmMockHash3'];
    } catch (error) {
      throw new Error(`Failed to list pinned files: ${error}`);
    }
  }

  /**
   * Get file URL for gateway access
   */
  getFileUrl(hash: string): string {
    return `${this.gatewayUrl}/${hash}`;
  }

  /**
   * Get gateway URL based on configuration
   */
  private getGatewayUrl(): string {
    if (config.ipfs.host === 'ipfs.infura.io') {
      return 'https://ipfs.io/ipfs';
    }
    
    if (config.ipfs.protocol === 'https') {
      return `https://${config.ipfs.host}/ipfs`;
    }
    
    return `http://${config.ipfs.host}:8080/ipfs`;
  }

  /**
   * Validate IPFS hash format
   */
  isValidHash(hash: string): boolean {
    // Basic IPFS hash validation (CIDv0 or CIDv1)
    const cidv0Regex = /^Qm[1-9A-HJ-NP-Za-km-z]{44}$/;
    const cidv1Regex = /^b[A-Za-z2-7]{58}$|^B[A-Z2-7]{58}$|^z[1-9A-HJ-NP-Za-km-z]{48}$|^F[0-9A-F]{50}$/;
    
    return cidv0Regex.test(hash) || cidv1Regex.test(hash);
  }

  /**
   * Get IPFS node info
   */
  async getNodeInfo(): Promise<any> {
    try {
      // Mock node info - TODO: Implement real IPFS when package is fixed
      return {
        id: 'QmMockNodeId',
        publicKey: 'mockPublicKey',
        addresses: ['/ip4/127.0.0.1/tcp/4001'],
        agentVersion: 'mock-ipfs/1.0.0',
        protocolVersion: 'ipfs/0.1.0'
      };
    } catch (error) {
      throw new Error(`Failed to get IPFS node info: ${error}`);
    }
  }

  /**
   * Upload work submission with metadata
   */
  async uploadWorkSubmission(
    file: Buffer,
    fileName: string,
    metadata: {
      escrowId: string;
      freelancerAddress: string;
      description: string;
      submittedAt: Date;
    }
  ): Promise<{ fileHash: string; metadataHash: string; fileUrl: string }> {
    try {
      // Upload the actual file
      const fileResult = await this.uploadFile(file, fileName);
      
      // Create metadata object
      const metadataObj = {
        ...metadata,
        fileName,
        fileHash: fileResult.hash,
        fileSize: fileResult.size,
        uploadedAt: new Date().toISOString(),
      };

      // Upload metadata as JSON
      const metadataResult = await this.uploadJSON(metadataObj, `metadata-${metadata.escrowId}.json`);

      return {
        fileHash: fileResult.hash,
        metadataHash: metadataResult.hash,
        fileUrl: fileResult.url,
      };
    } catch (error) {
      throw new Error(`Failed to upload work submission: ${error}`);
    }
  }

  /**
   * Upload dispute evidence
   */
  async uploadDisputeEvidence(
    files: { name: string; content: Buffer }[],
    disputeId: string,
    uploaderAddress: string
  ): Promise<{ evidenceHashes: string[]; metadataHash: string }> {
    try {
      // Upload all evidence files
      const fileResults = await this.uploadFiles(files);
      
      // Create evidence metadata
      const evidenceMetadata = {
        disputeId,
        uploaderAddress,
        uploadedAt: new Date().toISOString(),
        files: fileResults.map((result, index) => ({
          name: files[index].name,
          hash: result.hash,
          size: result.size,
          url: result.url,
        })),
      };

      // Upload metadata
      const metadataResult = await this.uploadJSON(
        evidenceMetadata,
        `dispute-evidence-${disputeId}.json`
      );

      return {
        evidenceHashes: fileResults.map(r => r.hash),
        metadataHash: metadataResult.hash,
      };
    } catch (error) {
      throw new Error(`Failed to upload dispute evidence: ${error}`);
    }
  }
}

export default IPFSService;
