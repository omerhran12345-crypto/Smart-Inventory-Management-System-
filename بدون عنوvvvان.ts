// apps/api/src/modules/socket/socket.gateway.ts
import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/',
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(SocketGateway.name);
  private clientTenantMap = new Map<string, Set<string>>();

  handleConnection(client: Socket) {
    const tenantId = client.handshake.query.tenantId as string;
    if (tenantId) {
      if (!this.clientTenantMap.has(tenantId)) {
        this.clientTenantMap.set(tenantId, new Set());
      }
      this.clientTenantMap.get(tenantId)?.add(client.id);
      this.logger.log(`Client connected: ${client.id} for tenant ${tenantId}`);
    }
  }

  handleDisconnect(client: Socket) {
    for (const [tenantId, clients] of this.clientTenantMap.entries()) {
      if (clients.has(client.id)) {
        clients.delete(client.id);
        if (clients.size === 0) this.clientTenantMap.delete(tenantId);
      }
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // إرسال حدث لجميع عملاء قطاع معين
  emitToTenant(tenantId: string, event: string, data: any) {
    const clients = this.clientTenantMap.get(tenantId);
    if (clients) {
      clients.forEach((clientId) => {
        this.server.to(clientId).emit(event, data);
      });
    }
  }

  @SubscribeMessage('joinTenant')
  handleJoinTenant(client: Socket, payload: { tenantId: string }) {
    if (payload.tenantId) {
      client.join(`tenant:${payload.tenantId}`);
    }
  }

  @SubscribeMessage('ping')
  handlePing(client: Socket, payload: any) {
    client.emit('pong', { received: payload, timestamp: Date.now() });
  }
}