import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as https from 'https';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

type LoadedServiceClient = Record<string, any>;

export interface GrpcClientConfig {
    address: string; // e.g. "grpcb.in:9000"
    packageName: string; // e.g. "example.v1"
    serviceName: string; // e.g. "ItemService"
    protoPathOrUrl: string; // local path or https URL to .proto
}

function downloadProtoFile(url: string, destinationDir: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const fileName = path.basename(new URL(url).pathname) || 'schema.proto';
        const destPath = path.join(destinationDir, fileName);

        const file = fs.createWriteStream(destPath);
        https
            .get(url, (res) => {
                if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                    // simple redirect follow
                    https.get(res.headers.location, (res2) => {
                        if (res2.statusCode && res2.statusCode >= 400) {
                            reject(new Error(`Failed to download proto: HTTP ${res2.statusCode}`));
                            return;
                        }
                        res2.pipe(file);
                        file.on('finish', () => file.close(() => resolve(destPath)));
                    }).on('error', reject);
                    return;
                }
                if (res.statusCode && res.statusCode >= 400) {
                    reject(new Error(`Failed to download proto: HTTP ${res.statusCode}`));
                    return;
                }
                res.pipe(file);
                file.on('finish', () => file.close(() => resolve(destPath)));
            })
            .on('error', (err) => {
                fs.unlink(destPath, () => reject(err));
            });
    });
}

async function resolveProto(protoPathOrUrl: string): Promise<string> {
    if (/^https?:\/\//i.test(protoPathOrUrl)) {
        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'grpc-proto-'));
        return await downloadProtoFile(protoPathOrUrl, tmpDir);
    }
    const abs = path.isAbsolute(protoPathOrUrl)
        ? protoPathOrUrl
        : path.resolve(process.cwd(), protoPathOrUrl);
    if (!fs.existsSync(abs)) {
        throw new Error(`Proto file not found at ${abs}`);
    }
    return abs;
}

export async function loadGrpcServiceClient(config: GrpcClientConfig): Promise<LoadedServiceClient> {
    const protoPath = await resolveProto(config.protoPathOrUrl);

    const packageDefinition = await protoLoader.load(protoPath, {
        keepCase: true,
        longs: String,
        enums: String,
        defaults: true,
        oneofs: true,
        includeDirs: [path.dirname(protoPath)],
    });

    const grpcObject = (grpc.loadPackageDefinition(packageDefinition) as unknown) as Record<string, any>;

    // Traverse nested package names, e.g. example.v1 -> grpcObject.example.v1
    const pkg = config.packageName.split('.').reduce<Record<string, any>>((obj, key) => {
        if (!obj || !Object.prototype.hasOwnProperty.call(obj, key)) {
            throw new Error(`Package segment not found in loaded proto: ${key}`);
        }
        return obj[key];
    }, grpcObject);

    const ServiceCtor = pkg[config.serviceName];
    if (!ServiceCtor) {
        throw new Error(`Service ${config.packageName}.${config.serviceName} not found in proto`);
    }

    const client = new ServiceCtor(config.address, grpc.credentials.createInsecure());
    return client as LoadedServiceClient;
}

// High-level CRUD helpers that call RPCs named CreateItem/ReadItem/UpdateItem/DeleteItem
export interface CrudClient {
    createItem<TReq, TRes>(request: TReq): Promise<TRes>;
    readItem<TRes>(id: string): Promise<TRes>;
    updateItem<TReq, TRes>(request: TReq): Promise<TRes>;
    deleteItem<TRes>(id: string): Promise<TRes>;
}

export async function createCrudClient(config: GrpcClientConfig): Promise<CrudClient> {
    const client = await loadGrpcServiceClient(config);

    const promisifyUnary = (methodName: string) => {
        if (typeof client[methodName] !== 'function') {
            throw new Error(`Method ${methodName} not found on service ${config.serviceName}`);
        }
        return (payload: any) =>
            new Promise<any>((resolve, reject) => {
                client[methodName](payload, (err: grpc.ServiceError | null, res: unknown) => {
                    if (err) return reject(err);
                    resolve(res);
                });
            });
    };

    const callCreate = promisifyUnary('CreateItem');
    const callRead = promisifyUnary('ReadItem');
    const callUpdate = promisifyUnary('UpdateItem');
    const callDelete = promisifyUnary('DeleteItem');

    return {
        createItem: (request) => callCreate(request),
        readItem: (id) => callRead({ id }),
        updateItem: (request) => callUpdate(request),
        deleteItem: (id) => callDelete({ id }),
    };
}

// Convenience: read config from env and expose a lazy singleton factory
let singletonCrudClient: Promise<CrudClient> | null = null;
export function getEnvCrudClient(): Promise<CrudClient> {
    if (!singletonCrudClient) {
        const address = process.env.GRPC_ADDRESS || 'localhost:50051';
        const packageName = process.env.GRPC_PACKAGE || 'example.v1';
        const serviceName = process.env.GRPC_SERVICE || 'ItemService';
        const protoPathOrUrl =
            process.env.GRPC_PROTO_PATH || process.env.GRPC_PROTO_URL || 'protos/item.proto';

        singletonCrudClient = createCrudClient({ address, packageName, serviceName, protoPathOrUrl });
    }
    return singletonCrudClient;
}


