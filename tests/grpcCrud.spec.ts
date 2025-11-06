import { test, expect } from '@playwright/test';
import { getEnvCrudClient } from '../utils/grpcClient';

const hasProtoConfig = Boolean(
    process.env.GRPC_PROTO_PATH || process.env.GRPC_PROTO_URL || 'protos/item.proto'
);
const grpcEnabled = process.env.GRPC_ENABLED === '1';

test.describe('gRPC CRUD example (grpcb.in)', () => {
    test.skip(!grpcEnabled || !hasProtoConfig, 'Set GRPC_ENABLED=1 and proto config to run this test');

    test('should perform Create, Read, Update, Delete', async () => {
        const client = await getEnvCrudClient();

        // Create
        const created: any = await client.createItem({ name: 'Test Item', description: 'Hello gRPC' });
        expect(created).toBeTruthy();
        const id = created.id || created.item?.id || created.itemId?.id;
        expect(id, 'Response should contain id').toBeTruthy();

        // Read
        const readBack: any = await client.readItem(String(id));
        expect(readBack).toBeTruthy();

        // Update
        const updated: any = await client.updateItem({ id: String(id), name: 'Updated Name' });
        expect(updated).toBeTruthy();

        // Delete
        const deleted: any = await client.deleteItem(String(id));
        expect(deleted).toBeTruthy();
    });
});


