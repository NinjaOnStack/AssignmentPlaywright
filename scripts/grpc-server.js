/* Minimal local gRPC server implementing example.v1.ItemService for CRUD */
const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const PROTO_PATH = path.resolve(__dirname, '..', 'protos', 'item.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const grpcObject = grpc.loadPackageDefinition(packageDefinition);
const itemPkg = grpcObject.example.v1;

/** In-memory store */
const items = new Map();

function createItem(call, callback) {
  const req = call.request || {};
  const id = req.id && String(req.id).trim() ? String(req.id) : String(Date.now());
  const item = { id, name: req.name || '', description: req.description || '' };
  items.set(id, item);
  callback(null, item);
}

function readItem(call, callback) {
  const id = call.request?.id;
  const item = id ? items.get(String(id)) : null;
  if (!item) return callback({ code: grpc.status.NOT_FOUND, details: 'Item not found' });
  callback(null, item);
}

function updateItem(call, callback) {
  const req = call.request || {};
  const id = req.id;
  if (!id || !items.has(String(id))) {
    return callback({ code: grpc.status.NOT_FOUND, details: 'Item not found' });
  }
  const existing = items.get(String(id));
  const updated = {
    id: String(id),
    name: req.name ?? existing.name,
    description: req.description ?? existing.description,
  };
  items.set(String(id), updated);
  callback(null, updated);
}

function deleteItem(call, callback) {
  const id = call.request?.id;
  const success = id ? items.delete(String(id)) : false;
  callback(null, { success });
}

function main() {
  const address = process.env.GRPC_MOCK_ADDRESS || '[::]:50051';
  const server = new grpc.Server();
  server.addService(itemPkg.ItemService.service, {
    CreateItem: createItem,
    ReadItem: readItem,
    UpdateItem: updateItem,
    DeleteItem: deleteItem,
  });
  server.bindAsync(address, grpc.ServerCredentials.createInsecure(), (err) => {
    if (err) {
      console.error('Failed to bind gRPC server:', err);
      process.exit(1);
    }
    console.log(`gRPC mock server listening on ${address}`);
    server.start();
  });
}

if (require.main === module) {
  main();
}


