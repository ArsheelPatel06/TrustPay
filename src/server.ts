import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cron from 'node-cron';

import config from '@/config';
import { connectDatabase } from '@/models';
import routes from '@/routes';
import { 
  errorHandler, 
  notFoundHandler, 
  corsOptions,
  rateLimiter 
} from '@/middleware';
import { EscrowService, NotificationService } from '@/services';

class TrustPayServer {
  private app: express.Application;
  private server: any;
  private io: SocketIOServer;
  private escrowService: EscrowService;
  private notificationService: NotificationService;

  constructor() {
    this.app = express();
    this.server = createServer(this.app);
    this.io = new SocketIOServer(this.server, {
      cors: corsOptions
    });
    this.escrowService = new EscrowService();
    this.notificationService = new NotificationService();

    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
    this.initializeSocketIO();
    this.initializeCronJobs();
  }

  private initializeMiddleware(): void {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
      crossOriginEmbedderPolicy: false
    }));

    // CORS
    this.app.use(cors(corsOptions));

    // Rate limiting
    this.app.use(rateLimiter);

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging in development
    if (config.nodeEnv === 'development') {
      this.app.use((req, res, next) => {
        console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
        next();
      });
    }
  }

  private initializeRoutes(): void {
    // API routes
    this.app.use('/api', routes);

    // Root endpoint
    this.app.get('/', (req, res) => {
      res.json({
        success: true,
        data: {
          message: 'Welcome to TrustPay API',
          version: '1.0.0',
          documentation: '/api/health',
          timestamp: new Date().toISOString()
        }
      });
    });
  }

  private initializeErrorHandling(): void {
    // 404 handler
    this.app.use(notFoundHandler);

    // Global error handler
    this.app.use(errorHandler);
  }

  private initializeSocketIO(): void {
    // Set notification service socket instance
    this.notificationService.setSocketIO(this.io);

    this.io.on('connection', (socket) => {
      console.log(`Client connected: ${socket.id}`);

      // Handle user authentication for real-time notifications
      socket.on('authenticate', (data) => {
        const { stellarAddress } = data;
        if (stellarAddress) {
          socket.join(`user_${stellarAddress}`);
          console.log(`User ${stellarAddress} joined their notification room`);
        }
      });

      // Handle escrow room joining
      socket.on('join_escrow', (data) => {
        const { escrowId } = data;
        if (escrowId) {
          socket.join(`escrow_${escrowId}`);
          console.log(`Client joined escrow room: ${escrowId}`);
        }
      });

      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
      });
    });
  }

  private initializeCronJobs(): void {
    // Handle expired escrows every hour
    cron.schedule('0 * * * *', async () => {
      try {
        console.log('Running expired escrows cleanup...');
        await this.escrowService.handleExpiredEscrows();
        console.log('Expired escrows cleanup completed');
      } catch (error) {
        console.error('Failed to handle expired escrows:', error);
      }
    });

    // Health check log every 6 hours
    cron.schedule('0 */6 * * *', () => {
      console.log(`TrustPay API Health Check - ${new Date().toISOString()}`);
    });
  }

  public async start(): Promise<void> {
    try {
      // Connect to database
      await connectDatabase();

      // Test notification service
      const emailConfigValid = await this.notificationService.testEmailConfig();
      if (!emailConfigValid) {
        console.warn('⚠️ Email configuration test failed. Email notifications will not work.');
      }

      // Start server
      this.server.listen(config.port, () => {
        console.log('🚀 TrustPay API Server Started');
        console.log(`📍 Server running on port ${config.port}`);
        console.log(`🌍 Environment: ${config.nodeEnv}`);
        console.log(`⭐ Stellar Network: ${config.stellar.network}`);
        console.log(`🔗 Horizon URL: ${config.stellar.horizonUrl}`);
        console.log(`📡 Socket.IO enabled for real-time notifications`);
        console.log(`⏰ Cron jobs initialized for automated tasks`);
        console.log('✅ All systems operational');
      });

      // Graceful shutdown handling
      process.on('SIGTERM', this.gracefulShutdown.bind(this));
      process.on('SIGINT', this.gracefulShutdown.bind(this));

    } catch (error) {
      console.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  }

  private async gracefulShutdown(signal: string): Promise<void> {
    console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);

    // Close server
    this.server.close(() => {
      console.log('📡 HTTP server closed');
    });

    // Close Socket.IO
    this.io.close(() => {
      console.log('🔌 Socket.IO server closed');
    });

    // Close database connection
    try {
      const { disconnectDatabase } = await import('@/models');
      await disconnectDatabase();
    } catch (error) {
      console.error('❌ Error closing database connection:', error);
    }

    console.log('✅ Graceful shutdown completed');
    process.exit(0);
  }

  public getApp(): express.Application {
    return this.app;
  }

  public getServer(): any {
    return this.server;
  }

  public getIO(): SocketIOServer {
    return this.io;
  }
}

// Start server if this file is run directly
if (require.main === module) {
  const server = new TrustPayServer();
  server.start().catch((error) => {
    console.error('❌ Failed to start TrustPay server:', error);
    process.exit(1);
  });
}

export default TrustPayServer;
